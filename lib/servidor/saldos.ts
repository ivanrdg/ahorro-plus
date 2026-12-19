import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import { aportes, cuentas, metas, movimientos } from "@/db/schema";
import { calcularSaldo } from "@/lib/saldos";
import type { TipoCuenta } from "@/lib/categorias";
import { db } from "./usuario";
import { obtenerDbTransaccional } from "@/db";

export type SaldoCuenta = {
  id: string;
  nombre: string;
  tipo: TipoCuenta;
  saldoInicial: number;
  saldo: number;
  reservado: number;
  disponible: number;
  archivada: boolean;
};

type BaseTransaccional =
  ReturnType<typeof obtenerDbTransaccional>["base"];

type Transaccion =
  Parameters<Parameters<BaseTransaccional["transaction"]>[0]>[0];

export async function obtenerSaldos(
  usuarioId: string,
  incluirArchivadas = false,
  conexion: ReturnType<typeof db> | Transaccion = db()
): Promise<SaldoCuenta[]> {
  const filas = await conexion
    .select({
      id: cuentas.id,
      nombre: cuentas.nombre,
      tipo: cuentas.tipo,
      saldoInicial: cuentas.saldoInicial,
      archivada: cuentas.archivada,

      ingresos: sql<string>`coalesce((
        select sum(m.monto)
        from ${movimientos} m
        where m.usuario_id = "cuentas"."usuario_id"
          and m.cuenta_id = "cuentas"."id"
          and m.tipo = 'ingreso'
      ), 0)`,

      gastos: sql<string>`coalesce((
        select sum(m.monto)
        from ${movimientos} m
        where m.usuario_id = "cuentas"."usuario_id"
          and m.cuenta_id = "cuentas"."id"
          and m.tipo = 'gasto'
      ), 0)`,

      entradas: sql<string>`coalesce((
        select sum(m.monto)
        from ${movimientos} m
        where m.usuario_id = "cuentas"."usuario_id"
          and m.cuenta_destino_id = "cuentas"."id"
          and m.tipo = 'transferencia'
      ), 0)`,

      salidas: sql<string>`coalesce((
        select sum(m.monto)
        from ${movimientos} m
        where m.usuario_id = "cuentas"."usuario_id"
          and m.cuenta_id = "cuentas"."id"
          and m.tipo = 'transferencia'
      ), 0)`,

      reservado: sql<string>`coalesce((
        select sum(a.monto)
        from ${aportes} a
        inner join ${metas} mt on mt.id = a.meta_id
        where a.cuenta_id = "cuentas"."id"
            and mt.usuario_id = "cuentas"."usuario_id"
      ), 0)`,
    })
    .from(cuentas)
    .where(
      and(
        eq(cuentas.usuarioId, usuarioId),
        incluirArchivadas
          ? undefined
          : eq(cuentas.archivada, false)
      )
    )
    .orderBy(asc(cuentas.creadoEn));

  return filas.map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    tipo: fila.tipo,
    saldoInicial: Number(fila.saldoInicial),
    archivada: fila.archivada,

    ...calcularSaldo(
    fila.saldoInicial,
    fila.ingresos,
    fila.gastos,
    fila.entradas,
    fila.salidas,
    fila.reservado
    ),
  }));
}