"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql, isNull } from "drizzle-orm";
import { aportes, cuentas, metas, movimientos, presupuestos, progreso } from "@/db/schema";
import { CATEGORIAS_GASTO, esCategoriaValida } from "@/lib/categorias";
import { obtenerTipoDeCambio } from "@/lib/economia";
import { hoyLima } from "@/lib/fechas";
import { lecciones } from "@/lib/datos/lecciones";
import {
  leerMonto,
  type Errores,
  type Resultado,
  tieneErrores,
  validarCuenta,
  validarMeta,
  validarMovimiento,
} from "@/lib/validacion";
import { db, usuarioActual, usuarioOpcional } from "./usuario";
import { tieneFondos, aCentimos } from "@/lib/saldos";
import { obtenerSaldos } from "./saldos";
import { transaccionFinanciera } from "./transacciones";

const revisar = (errores: Errores): Resultado => ({ ok: false, mensaje: "Revisa los campos marcados.", errores });
const listo = (mensaje: string): Resultado => {
  revalidatePath("/app", "layout");
  return { ok: true, mensaje, marca: Date.now() };
};



/* ---------- Movimientos ---------- */

export async function registrarMovimiento(
  _: Resultado,
  fd: FormData
): Promise<Resultado> {
  const usuario = await usuarioActual();
  const { errores, datos } = validarMovimiento(fd);

  if (tieneErrores(errores)) return revisar(errores);

  let monto = datos.monto;
  let montoOriginal: string | null = null;

  // Obtener el tipo de cambio antes de iniciar la transacción.
  if (datos.moneda === "USD") {
    try {
      const { tasas } = await obtenerTipoDeCambio("USD");
      const tipoCambio = tasas.PEN;

      if (!Number.isFinite(tipoCambio) || tipoCambio <= 0) {
        return {
          ok: false,
          mensaje: "El tipo de cambio recibido no es válido.",
        };
      }

      montoOriginal = datos.monto.toFixed(2);
      monto = Math.round(datos.monto * tipoCambio * 100) / 100;

      if (
        !Number.isFinite(monto) ||
        monto <= 0 ||
        monto > 9_999_999_999.99
      ) {
        return revisar({
          monto: "El monto convertido está fuera del rango permitido.",
        });
      }
    } catch {
      return {
        ok: false,
        mensaje: "No se pudo obtener el tipo de cambio. Registra el monto en soles o intenta de nuevo.",
      };
    }
  }

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const saldos = await obtenerSaldos(
          usuario.id,
          false,
          tx
        );

        const origen = saldos.find(
          (c) => c.id === datos.cuentaId
        );

        if (!origen) {
          return revisar({
            cuentaId: "La cuenta no existe o está archivada.",
          });
        }

        if (datos.tipo === "transferencia") {
          const destino = saldos.find(
            (c) => c.id === datos.cuentaDestinoId
          );

          if (!destino) {
            return revisar({
              cuentaDestinoId: "La cuenta de destino no existe o está archivada.",
            });
          }

          // No permitir adelantos de efectivo desde tarjetas.
          if (origen.tipo === "tarjeta") {
            return revisar({
              cuentaId: "No puedes transferir dinero desde una tarjeta de crédito.",
            });
          }
        }

        const consumeFondos =
          datos.tipo === "gasto" ||
          datos.tipo === "transferencia";

        if (
          consumeFondos &&
          origen.tipo !== "tarjeta" &&
          !tieneFondos(origen.disponible, monto)
        ) {
          const disponible = Math.max(
            0,
            origen.disponible
          ).toFixed(2);

          return {
            ok: false,
            mensaje: `Saldo insuficiente en ${origen.nombre}. Disponible: S/ ${disponible}.`,
            errores: {
              monto: "El importe supera el saldo disponible.",
            },
          };
        }

        await tx.insert(movimientos).values({
          usuarioId: usuario.id,
          cuentaId: datos.cuentaId,
          cuentaDestinoId: datos.cuentaDestinoId,
          tipo: datos.tipo,
          categoria: datos.categoria,
          descripcion:
            datos.descripcion ||
            (datos.tipo === "transferencia"
              ? "Transferencia entre cuentas"
              : ""),
          monto: monto.toFixed(2),
          moneda: datos.moneda,
          montoOriginal,
          fecha: datos.fecha,
        });

        const etiqueta = {
          gasto: "Gasto",
          ingreso: "Ingreso",
          transferencia: "Transferencia",
        }[datos.tipo];

        return {
          ok: true,
          mensaje: `${etiqueta} registrado.`,
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error al registrar movimiento:", error);

    return {
      ok: false,
      mensaje: "No se pudo registrar el movimiento. Intenta nuevamente.",
    };
  }
}

export async function eliminarMovimiento(
  id: string
): Promise<Resultado> {
  const usuario = await usuarioActual();

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const [movimiento] = await tx
          .select()
          .from(movimientos)
          .where(
            and(
              eq(movimientos.id, id),
              eq(movimientos.usuarioId, usuario.id)
            )
          );

        if (!movimiento) {
          return {
            ok: false,
            mensaje: "El movimiento no existe o ya fue eliminado.",
          };
        }

        const saldos = await obtenerSaldos(
          usuario.id,
          true,
          tx
        );

        const cuentaAfectadaId =
          movimiento.tipo === "ingreso"
            ? movimiento.cuentaId
            : movimiento.tipo === "transferencia"
              ? movimiento.cuentaDestinoId
              : null;

        if (cuentaAfectadaId) {
          const cuenta = saldos.find(
            (c) => c.id === cuentaAfectadaId
          );

          if (!cuenta) {
            return {
              ok: false,
              mensaje: "No se encontró la cuenta afectada.",
            };
          }

          if (
            cuenta.tipo !== "tarjeta" &&
            aCentimos(cuenta.disponible) <
              aCentimos(movimiento.monto)
          ) {
            return {
              ok: false,
              mensaje:
                `No puedes eliminar este movimiento porque dejaría sin fondos suficientes a ${cuenta.nombre}.`,
            };
          }
        }

        await tx
          .delete(movimientos)
          .where(
            and(
              eq(movimientos.id, id),
              eq(movimientos.usuarioId, usuario.id)
            )
          );

        return {
          ok: true,
          mensaje: "Movimiento eliminado.",
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error al eliminar movimiento:", error);

    return {
      ok: false,
      mensaje: "No se pudo eliminar el movimiento.",
    };
  }
}

/* ---------- Cuentas ---------- */


export async function crearCuenta(
  _: Resultado,
  fd: FormData
): Promise<Resultado> {
  const usuario = await usuarioActual();
  const { errores, datos } = validarCuenta(fd);

  if (tieneErrores(errores)) {
    return revisar(errores);
  }

  await db()
    .insert(cuentas)
    .values({
      usuarioId: usuario.id,
      nombre: datos.nombre,
      tipo: datos.tipo,
      saldoInicial: datos.saldoInicial.toFixed(2),
      limiteCredito:
        datos.limiteCredito === null
          ? null
          : datos.limiteCredito.toFixed(2),
    });

  return listo(`Cuenta «${datos.nombre}» creada.`);
}


export async function archivarCuenta(
  id: string
): Promise<Resultado> {
  const usuario = await usuarioActual();

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const activas = await obtenerSaldos(
          usuario.id,
          false,
          tx
        );

        const cuenta = activas.find(
          (c) => c.id === id
        );

        if (!cuenta) {
          return {
            ok: false,
            mensaje: "La cuenta no existe o ya está archivada.",
          };
        }

        if (activas.length <= 1) {
          return {
            ok: false,
            mensaje:
              "Necesitas al menos una cuenta para registrar movimientos.",
          };
        }

        if (
          aCentimos(cuenta.saldo) !== 0 ||
          aCentimos(cuenta.reservado) !== 0
        ) {
          return {
            ok: false,
            mensaje:
              "No puedes archivar una cuenta con saldo, deuda o dinero reservado. Regulariza la cuenta primero.",
          };
        }

        await tx
          .update(cuentas)
          .set({ archivada: true })
          .where(
            and(
              eq(cuentas.id, id),
              eq(cuentas.usuarioId, usuario.id),
              eq(cuentas.archivada, false)
            )
          );

        return {
          ok: true,
          mensaje:
            "Cuenta archivada. Sus movimientos se mantienen en tu historial.",
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error al archivar cuenta:", error);

    return {
      ok: false,
      mensaje: "No se pudo archivar la cuenta.",
    };
  }
}

/* ---------- Presupuestos ---------- */

export async function guardarPresupuesto(_: Resultado, fd: FormData): Promise<Resultado> {
  const usuario = await usuarioActual();
  const errores: Errores = {};
  const categoria = String(fd.get("categoria") ?? "");
  if (!esCategoriaValida(categoria, "gasto")) errores.categoria = "Elige una categoría de gasto.";
  const limite = leerMonto(String(fd.get("limite") ?? "").trim(), errores, "limite");
  if (tieneErrores(errores)) return revisar(errores);

  await db()
    .insert(presupuestos)
    .values({ usuarioId: usuario.id, categoria, limite: limite.toFixed(2) })
    .onConflictDoUpdate({ target: [presupuestos.usuarioId, presupuestos.categoria], set: { limite: limite.toFixed(2) } });
  const nombre = CATEGORIAS_GASTO.find((c) => c.id === categoria)?.nombre;
  return listo(`Presupuesto de ${nombre} guardado.`);
}

export async function eliminarPresupuesto(categoria: string): Promise<Resultado> {
  const usuario = await usuarioActual();
  await db()
    .delete(presupuestos)
    .where(and(eq(presupuestos.usuarioId, usuario.id), eq(presupuestos.categoria, categoria)));
  return listo("Presupuesto eliminado.");
}

/* ---------- Metas ---------- */

export async function crearMeta(_: Resultado, fd: FormData): Promise<Resultado> {
  const usuario = await usuarioActual();
  const { errores, datos } = validarMeta(fd);
  if (tieneErrores(errores)) return revisar(errores);
  await db()
    .insert(metas)
    .values({ usuarioId: usuario.id, nombre: datos.nombre, objetivo: datos.objetivo.toFixed(2), fechaLimite: datos.fechaLimite });
  return listo(`Meta «${datos.nombre}» creada.`);
}


export async function aportarMeta(
  _: Resultado,
  fd: FormData
): Promise<Resultado> {
  const usuario = await usuarioActual();

  const metaId = String(fd.get("metaId") ?? "");
  const cuentaId = String(fd.get("cuentaId") ?? "");
  const sentido = String(fd.get("sentido") ?? "");

  const errores: Errores = {};

  const monto = leerMonto(
    String(fd.get("monto") ?? "").trim(),
    errores
  );

  if (!metaId) {
    errores.metaId = "Selecciona una meta.";
  }

  if (!cuentaId) {
    errores.cuentaId = "Selecciona una cuenta.";
  }

  if (sentido !== "aportar" && sentido !== "retirar") {
    errores.sentido = "La operación no es válida.";
  }

  if (!Number.isFinite(monto) || aCentimos(monto) <= 0) {
    errores.monto = "El importe mínimo es S/ 0.01.";
  }

  if (tieneErrores(errores)) {
    return revisar(errores);
  }

  const retirar = sentido === "retirar";

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const [meta] = await tx
          .select({
            id: metas.id,
            nombre: metas.nombre,
          })
          .from(metas)
          .where(
            and(
              eq(metas.id, metaId),
              eq(metas.usuarioId, usuario.id),
              eq(metas.archivada, false)
            )
          );

        if (!meta) {
          return {
            ok: false,
            mensaje: "La meta no existe o está archivada.",
          };
        }

        const saldos = await obtenerSaldos(
          usuario.id,
          false,
          tx
        );

        const cuenta = saldos.find(
          (c) => c.id === cuentaId
        );

        if (!cuenta) {
          return revisar({
            cuentaId: "La cuenta no existe o está archivada.",
          });
        }

        if (cuenta.tipo === "tarjeta") {
          return revisar({
            cuentaId: "No puedes reservar dinero de una tarjeta de crédito.",
          });
        }

        if (!retirar) {
          if (!tieneFondos(cuenta.disponible, monto)) {
            return {
              ok: false,
              mensaje:
                `Saldo insuficiente en ${cuenta.nombre}. ` +
                `Disponible: S/ ${Math.max(0, cuenta.disponible).toFixed(2)}.`,
              errores: {
                monto: "El aporte supera el saldo disponible.",
              },
            };
          }
        } else {
          const [reserva] = await tx
            .select({
              total: sql<string>`coalesce(sum(${aportes.monto}), 0)`,
            })
            .from(aportes)
            .where(
              and(
                eq(aportes.metaId, meta.id),
                eq(aportes.cuentaId, cuenta.id)
              )
            );

          const reservado = Number(reserva?.total ?? 0);

          if (aCentimos(reservado) < aCentimos(monto)) {
            return {
              ok: false,
              mensaje:
                `Solo tienes S/ ${Math.max(0, reservado).toFixed(2)} ` +
                `reservados para esta meta en ${cuenta.nombre}.`,
              errores: {
                monto: "El retiro supera el importe reservado.",
              },
            };
          }
        }

        await tx.insert(aportes).values({
          metaId: meta.id,
          cuentaId: cuenta.id,
          monto: (retirar ? -monto : monto).toFixed(2),
          fecha: hoyLima(),
        });

        return {
          ok: true,
          mensaje: retirar
            ? `Dinero liberado en ${cuenta.nombre}.`
            : `Dinero reservado para ${meta.nombre}.`,
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error en operación de meta:", error);

    return {
      ok: false,
      mensaje: "No se pudo completar la operación. Intenta nuevamente.",
    };
  }
}


export async function conciliarMeta(
  _: Resultado,
  fd: FormData
): Promise<Resultado> {
  const usuario = await usuarioActual();

  const metaId = String(fd.get("metaId") ?? "");
  const cuentaId = String(fd.get("cuentaId") ?? "");

  const errores: Errores = {};

  if (!metaId) {
    errores.metaId = "La meta no es válida.";
  }

  if (!cuentaId) {
    errores.cuentaId = "Selecciona una cuenta.";
  }

  if (tieneErrores(errores)) {
    return revisar(errores);
  }

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const [meta] = await tx
          .select({
            id: metas.id,
            nombre: metas.nombre,
          })
          .from(metas)
          .where(
            and(
              eq(metas.id, metaId),
              eq(metas.usuarioId, usuario.id),
              eq(metas.archivada, false)
            )
          );

        if (!meta) {
          return {
            ok: false,
            mensaje: "La meta no existe o está archivada.",
          };
        }

        const pendientes = await tx
          .select({
            id: aportes.id,
            monto: aportes.monto,
          })
          .from(aportes)
          .where(
            and(
              eq(aportes.metaId, meta.id),
              isNull(aportes.cuentaId)
            )
          );

        if (pendientes.length === 0) {
          return {
            ok: false,
            mensaje: "No existen aportes pendientes de conciliación.",
          };
        }

        // Los historiales con retiros requieren
        // una conciliación individual posterior.
        if (
          pendientes.some(
            (a) => aCentimos(a.monto) <= 0
          )
        ) {
          return {
            ok: false,
            mensaje:
              "El historial contiene retiros o importes inválidos. " +
              "Requiere una conciliación individual.",
          };
        }

        const totalCentimos = pendientes.reduce(
          (s, a) => s + aCentimos(a.monto),
          0
        );

        const monto = totalCentimos / 100;

        const saldos = await obtenerSaldos(
          usuario.id,
          false,
          tx
        );

        const cuenta = saldos.find(
          (c) => c.id === cuentaId
        );

        if (!cuenta) {
          return revisar({
            cuentaId: "La cuenta no existe o está archivada.",
          });
        }

        if (cuenta.tipo === "tarjeta") {
          return revisar({
            cuentaId: "No puedes conciliar aportes con una tarjeta de crédito.",
          });
        }

        if (!tieneFondos(cuenta.disponible, monto)) {
          return {
            ok: false,
            mensaje:
              `Saldo insuficiente en ${cuenta.nombre}. ` +
              `Necesitas S/ ${monto.toFixed(2)} disponibles.`,
          };
        }

        await tx
          .update(aportes)
          .set({
            cuentaId: cuenta.id,
          })
          .where(
            and(
              eq(aportes.metaId, meta.id),
              isNull(aportes.cuentaId)
            )
          );

        return {
          ok: true,
          mensaje:
            `Se conciliaron S/ ${monto.toFixed(2)} ` +
            `de ${meta.nombre} con ${cuenta.nombre}.`,
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error al conciliar meta:", error);

    return {
      ok: false,
      mensaje: "No se pudo conciliar la meta.",
    };
  }
}


export async function eliminarMeta(
  id: string
): Promise<Resultado> {
  const usuario = await usuarioActual();

  try {
    const resultado = await transaccionFinanciera(
      usuario.id,
      async (tx): Promise<Resultado> => {
        const [meta] = await tx
          .select({ id: metas.id })
          .from(metas)
          .where(
            and(
              eq(metas.id, id),
              eq(metas.usuarioId, usuario.id),
              eq(metas.archivada, false)
            )
          );

        if (!meta) {
          return {
            ok: false,
            mensaje: "La meta no existe o ya está archivada.",
          };
        }

        const reservas = await tx
          .select({
            cuentaId: aportes.cuentaId,
            total: sql<string>`coalesce(sum(${aportes.monto}), 0)`,
          })
          .from(aportes)
          .where(eq(aportes.metaId, meta.id))
          .groupBy(aportes.cuentaId);

        if (
          reservas.some(
            (r) => aCentimos(r.total) !== 0
          )
        ) {
          return {
            ok: false,
            mensaje:
              "No puedes archivar una meta con dinero reservado " +
              "o aportes pendientes de conciliación.",
          };
        }

        await tx
          .update(metas)
          .set({ archivada: true })
          .where(
            and(
              eq(metas.id, id),
              eq(metas.usuarioId, usuario.id)
            )
          );

        return {
          ok: true,
          mensaje: "Meta archivada. Su historial se conserva.",
        };
      }
    );

    if (!resultado.ok) return resultado;

    return listo(resultado.mensaje);
  } catch (error) {
    console.error("Error al archivar meta:", error);

    return {
      ok: false,
      mensaje: "No se pudo archivar la meta.",
    };
  }
}


/* ---------- Lecciones ---------- */

/** Guarda la lección si hay sesión; si no, el cliente la recuerda en este navegador. */
export async function completarLeccion(leccionId: string): Promise<{ guardado: boolean }> {
  if (!lecciones.some((l) => l.id === leccionId)) return { guardado: false };
  const usuario = await usuarioOpcional();
  if (!usuario) return { guardado: false };
  await db().insert(progreso).values({ usuarioId: usuario.id, leccionId }).onConflictDoNothing();
  revalidatePath("/app", "layout");
  return { guardado: true };
}
