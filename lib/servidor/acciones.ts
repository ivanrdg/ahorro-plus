"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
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

const revisar = (errores: Errores): Resultado => ({ ok: false, mensaje: "Revisa los campos marcados.", errores });
const listo = (mensaje: string): Resultado => {
  revalidatePath("/app", "layout");
  return { ok: true, mensaje, marca: Date.now() };
};

async function cuentasPropias(usuarioId: string, ids: string[]) {
  const filas = await db()
    .select({ id: cuentas.id })
    .from(cuentas)
    .where(and(eq(cuentas.usuarioId, usuarioId), inArray(cuentas.id, ids)));
  return filas.length === new Set(ids).size;
}

/* ---------- Movimientos ---------- */

export async function registrarMovimiento(_: Resultado, fd: FormData): Promise<Resultado> {
  const usuario = await usuarioActual();
  const { errores, datos } = validarMovimiento(fd);
  if (tieneErrores(errores)) return revisar(errores);

  const ids = [datos.cuentaId, ...(datos.cuentaDestinoId ? [datos.cuentaDestinoId] : [])];
  if (!(await cuentasPropias(usuario.id, ids))) return revisar({ cuentaId: "Esa cuenta no existe." });

  let monto = datos.monto;
  let montoOriginal: string | null = null;
  if (datos.moneda === "USD") {
    try {
      const { tasas } = await obtenerTipoDeCambio("USD");
      montoOriginal = datos.monto.toFixed(2);
      monto = Math.round(datos.monto * tasas.PEN * 100) / 100;
    } catch {
      return { ok: false, mensaje: "No se pudo obtener el tipo de cambio. Registra el monto en soles o intenta de nuevo." };
    }
  }

  const etiqueta = { gasto: "Gasto", ingreso: "Ingreso", transferencia: "Transferencia" }[datos.tipo];
  await db()
    .insert(movimientos)
    .values({
      usuarioId: usuario.id,
      cuentaId: datos.cuentaId,
      cuentaDestinoId: datos.cuentaDestinoId,
      tipo: datos.tipo,
      categoria: datos.categoria,
      descripcion: datos.descripcion || (datos.tipo === "transferencia" ? "Transferencia entre cuentas" : ""),
      monto: monto.toFixed(2),
      moneda: datos.moneda,
      montoOriginal,
      fecha: datos.fecha,
    });
  return listo(`${etiqueta} registrado.`);
}

export async function eliminarMovimiento(id: string): Promise<Resultado> {
  const usuario = await usuarioActual();
  await db().delete(movimientos).where(and(eq(movimientos.id, id), eq(movimientos.usuarioId, usuario.id)));
  return listo("Movimiento eliminado.");
}

/* ---------- Cuentas ---------- */

export async function crearCuenta(_: Resultado, fd: FormData): Promise<Resultado> {
  const usuario = await usuarioActual();
  const { errores, datos } = validarCuenta(fd);
  if (tieneErrores(errores)) return revisar(errores);
  await db()
    .insert(cuentas)
    .values({ usuarioId: usuario.id, nombre: datos.nombre, tipo: datos.tipo, saldoInicial: datos.saldoInicial.toFixed(2) });
  return listo(`Cuenta «${datos.nombre}» creada.`);
}

export async function archivarCuenta(id: string): Promise<Resultado> {
  const usuario = await usuarioActual();
  const activas = await db()
    .select({ id: cuentas.id })
    .from(cuentas)
    .where(and(eq(cuentas.usuarioId, usuario.id), eq(cuentas.archivada, false)));
  if (activas.length <= 1) return { ok: false, mensaje: "Necesitas al menos una cuenta para registrar movimientos." };
  await db()
    .update(cuentas)
    .set({ archivada: true })
    .where(and(eq(cuentas.id, id), eq(cuentas.usuarioId, usuario.id)));
  return listo("Cuenta archivada. Sus movimientos se mantienen en tu historial.");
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

export async function aportarMeta(_: Resultado, fd: FormData): Promise<Resultado> {
  const usuario = await usuarioActual();
  const metaId = String(fd.get("metaId") ?? "");
  const retirar = fd.get("sentido") === "retirar";
  const errores: Errores = {};
  const monto = leerMonto(String(fd.get("monto") ?? "").trim(), errores);
  if (tieneErrores(errores)) return revisar(errores);

  const [meta] = await db()
    .select({ id: metas.id })
    .from(metas)
    .where(and(eq(metas.id, metaId), eq(metas.usuarioId, usuario.id)));
  if (!meta) return { ok: false, mensaje: "Esa meta no existe." };

  await db()
    .insert(aportes)
    .values({ metaId, monto: (retirar ? -monto : monto).toFixed(2), fecha: hoyLima() });
  return listo(retirar ? "Retiro anotado." : "Aporte anotado.");
}

export async function eliminarMeta(id: string): Promise<Resultado> {
  const usuario = await usuarioActual();
  await db().delete(metas).where(and(eq(metas.id, id), eq(metas.usuarioId, usuario.id)));
  return listo("Meta eliminada.");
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
