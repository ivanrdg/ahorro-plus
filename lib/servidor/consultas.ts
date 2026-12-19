import "server-only";
import { and, asc, desc, eq, gte, ilike, lte, or } from "drizzle-orm";
import { aportes, cuentas, metas, movimientos, presupuestos, progreso } from "@/db/schema";
import type { TipoCuenta } from "@/lib/categorias";
import { rangoMes } from "@/lib/fechas";
import type { Mov, Presupuesto } from "@/lib/finanzas";
import { db } from "./usuario";
import { obtenerSaldos } from "./saldos";

export type Cuenta = {
  id: string;
  nombre: string;
  tipo: TipoCuenta;
  saldoInicial: number;
  saldo: number;
  reservado: number;
  disponible: number;
};

const columnasMov = {
  id: movimientos.id,
  tipo: movimientos.tipo,
  categoria: movimientos.categoria,
  descripcion: movimientos.descripcion,
  monto: movimientos.monto,
  moneda: movimientos.moneda,
  montoOriginal: movimientos.montoOriginal,
  fecha: movimientos.fecha,
  cuentaId: movimientos.cuentaId,
  cuentaDestinoId: movimientos.cuentaDestinoId,
};

type FilaMov = { [K in keyof typeof columnasMov]: unknown };

function aMov(f: FilaMov): Mov {
  return {
    id: f.id as string,
    tipo: f.tipo as Mov["tipo"],
    categoria: f.categoria as string,
    descripcion: f.descripcion as string,
    monto: Number(f.monto),
    moneda: f.moneda as string,
    montoOriginal: f.montoOriginal === null ? null : Number(f.montoOriginal),
    fecha: f.fecha as string,
    cuentaId: f.cuentaId as string,
    cuentaDestinoId: (f.cuentaDestinoId as string | null) ?? null,
  };
}

/** Cuentas activas con su saldo: inicial + ingresos − gastos ± transferencias. */
export async function cuentasConSaldo(
  usuarioId: string
): Promise<Cuenta[]> {
  return obtenerSaldos(usuarioId);
}

export async function movimientosDelMes(usuarioId: string, mes: string): Promise<Mov[]> {
  const { desde, hasta } = rangoMes(mes);
  const filas = await db()
    .select(columnasMov)
    .from(movimientos)
    .where(and(eq(movimientos.usuarioId, usuarioId), gte(movimientos.fecha, desde), lte(movimientos.fecha, hasta)))
    .orderBy(desc(movimientos.fecha), desc(movimientos.creadoEn));
  return filas.map(aMov);
}

export type FiltrosMov = { mes?: string; cuenta?: string; categoria?: string; tipo?: string; q?: string };

export async function buscarMovimientos(usuarioId: string, f: FiltrosMov): Promise<Mov[]> {
  const condiciones = [eq(movimientos.usuarioId, usuarioId)];
  if (f.mes) {
    const { desde, hasta } = rangoMes(f.mes);
    condiciones.push(gte(movimientos.fecha, desde), lte(movimientos.fecha, hasta));
  }
  if (f.cuenta) condiciones.push(or(eq(movimientos.cuentaId, f.cuenta), eq(movimientos.cuentaDestinoId, f.cuenta))!);
  if (f.categoria) condiciones.push(eq(movimientos.categoria, f.categoria));
  if (f.tipo === "ingreso" || f.tipo === "gasto" || f.tipo === "transferencia") {
    condiciones.push(eq(movimientos.tipo, f.tipo));
  }
  if (f.q) condiciones.push(ilike(movimientos.descripcion, `%${f.q.replace(/[%_\\]/g, "\\$&")}%`));

  const filas = await db()
    .select(columnasMov)
    .from(movimientos)
    .where(and(...condiciones))
    .orderBy(desc(movimientos.fecha), desc(movimientos.creadoEn))
    .limit(500);
  return filas.map(aMov);
}

export async function ultimosMovimientos(usuarioId: string, cuantos = 6): Promise<Mov[]> {
  const filas = await db()
    .select(columnasMov)
    .from(movimientos)
    .where(eq(movimientos.usuarioId, usuarioId))
    .orderBy(desc(movimientos.fecha), desc(movimientos.creadoEn))
    .limit(cuantos);
  return filas.map(aMov);
}

export async function listaPresupuestos(usuarioId: string): Promise<Presupuesto[]> {
  const filas = await db()
    .select({ categoria: presupuestos.categoria, limite: presupuestos.limite })
    .from(presupuestos)
    .where(eq(presupuestos.usuarioId, usuarioId));
  return filas.map((f) => ({ categoria: f.categoria, limite: Number(f.limite) }));
}


export type Meta = {
  id: string;
  nombre: string;
  objetivo: number;
  fechaLimite: string | null;
  archivada: boolean;
  ahorrado: number;
  reservado: number;
  pendienteConciliacion: number;
  reservasPorCuenta: {
    cuentaId: string;
    monto: number;
  }[];
  aportes: {
    id: string;
    monto: number;
    fecha: string;
    cuentaId: string | null;
    cuentaNombre: string | null;
  }[];
};

export async function listaMetas(
  usuarioId: string,
  incluirArchivadas = false
): Promise<Meta[]> {
  const base = db();

  const filas = await base
    .select({
      id: metas.id,
      nombre: metas.nombre,
      objetivo: metas.objetivo,
      fechaLimite: metas.fechaLimite,
      archivada: metas.archivada,
    })
    .from(metas)
    .where(
      incluirArchivadas
        ? eq(metas.usuarioId, usuarioId)
        : and(
            eq(metas.usuarioId, usuarioId),
            eq(metas.archivada, false)
          )
    )
    .orderBy(asc(metas.creadoEn));

  if (filas.length === 0) return [];

  const todos = await base
    .select({
      id: aportes.id,
      metaId: aportes.metaId,
      monto: aportes.monto,
      fecha: aportes.fecha,
      cuentaId: aportes.cuentaId,
      cuentaNombre: cuentas.nombre,
    })
    .from(aportes)
    .innerJoin(metas, eq(metas.id, aportes.metaId))
    .leftJoin(
      cuentas,
      and(
        eq(cuentas.id, aportes.cuentaId),
        eq(cuentas.usuarioId, usuarioId)
      )
    )
    .where(eq(metas.usuarioId, usuarioId))
    .orderBy(
      desc(aportes.fecha),
      desc(aportes.creadoEn)
    );

  return filas.map((m) => {
    const propios = todos
      .filter((a) => a.metaId === m.id)
      .map((a) => ({
        id: a.id,
        monto: Number(a.monto),
        fecha: a.fecha,
        cuentaId: a.cuentaId,
        cuentaNombre: a.cuentaNombre,
      }));

    const reservas = new Map<string, number>();
    let reservadoCentimos = 0;
    let pendienteCentimos = 0;

    for (const aporte of propios) {
      const centimos = Math.round(aporte.monto * 100);

      if (aporte.cuentaId === null) {
        pendienteCentimos += centimos;
      } else {
        reservadoCentimos += centimos;

        reservas.set(
          aporte.cuentaId,
          (reservas.get(aporte.cuentaId) ?? 0) + centimos
        );
      }
    }

    return {
      id: m.id,
      nombre: m.nombre,
      objetivo: Number(m.objetivo),
      fechaLimite: m.fechaLimite,
      archivada: m.archivada,
      ahorrado:
        (reservadoCentimos + pendienteCentimos) / 100,
      reservado: reservadoCentimos / 100,
      pendienteConciliacion: pendienteCentimos / 100,
      reservasPorCuenta: Array.from(
        reservas,
        ([cuentaId, centimos]) => ({
          cuentaId,
          monto: centimos / 100,
        })
      ),
      aportes: propios,
    };
  });
}


export async function leccionesCompletadas(usuarioId: string): Promise<string[]> {
  const filas = await db()
    .select({ leccionId: progreso.leccionId })
    .from(progreso)
    .where(eq(progreso.usuarioId, usuarioId));
  return filas.map((f) => f.leccionId);
}
