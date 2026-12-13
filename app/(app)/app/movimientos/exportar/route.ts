import { nombreCategoria } from "@/lib/categorias";
import { esMesValido } from "@/lib/fechas";
import { buscarMovimientos, cuentasConSaldo } from "@/lib/servidor/consultas";
import { usuarioOpcional } from "@/lib/servidor/usuario";

/** Celda CSV segura: comillas dobles y sin fórmulas que Excel ejecute al abrir. */
function celda(v: string | number) {
  let t = String(v);
  if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
}

/** GET /app/movimientos/exportar?mes=&tipo=&categoria=&cuenta=&q= → archivo CSV. */
export async function GET(request: Request) {
  const usuario = await usuarioOpcional();
  if (!usuario) return new Response("Necesitas iniciar sesión.", { status: 401 });

  const p = new URL(request.url).searchParams;
  const mes = p.get("mes") ?? "";
  const filtros = {
    mes: esMesValido(mes) ? mes : undefined,
    tipo: p.get("tipo") ?? undefined,
    categoria: p.get("categoria") ?? undefined,
    cuenta: p.get("cuenta") ?? undefined,
    q: p.get("q")?.slice(0, 40) ?? undefined,
  };
  const [movs, cuentas] = await Promise.all([buscarMovimientos(usuario.id, filtros), cuentasConSaldo(usuario.id)]);
  const nombres = new Map(cuentas.map((c) => [c.id, c.nombre]));

  const filas = [
    ["Fecha", "Tipo", "Categoría", "Descripción", "Cuenta", "Cuenta destino", "Monto (S/)", "Moneda original", "Monto original"],
    ...movs.map((m) => [
      m.fecha,
      m.tipo,
      nombreCategoria(m.categoria),
      m.descripcion,
      nombres.get(m.cuentaId) ?? "",
      m.cuentaDestinoId ? (nombres.get(m.cuentaDestinoId) ?? "") : "",
      (m.tipo === "gasto" ? -m.monto : m.monto).toFixed(2),
      m.moneda,
      m.montoOriginal?.toFixed(2) ?? "",
    ]),
  ];
  // BOM para que Excel lea bien las tildes.
  const csv = "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ahorro-plus-${filtros.mes ?? "movimientos"}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
