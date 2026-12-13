import { categoria, CATEGORIAS_GASTO } from "@/lib/categorias";
import { diasDelMes } from "@/lib/fechas";

/** Movimiento tal como lo usa la interfaz (montos ya en número y en soles). */
export type Mov = {
  id: string;
  tipo: "ingreso" | "gasto" | "transferencia";
  categoria: string;
  descripcion: string;
  monto: number;
  moneda: string;
  montoOriginal: number | null;
  fecha: string;
  cuentaId: string;
  cuentaDestinoId: string | null;
};

export type Presupuesto = { categoria: string; limite: number };

const redondear = (n: number) => Math.round(n * 100) / 100;

export function totalesMes(movs: Mov[]) {
  let ingresos = 0;
  let gastos = 0;
  for (const m of movs) {
    if (m.tipo === "ingreso") ingresos += m.monto;
    else if (m.tipo === "gasto") gastos += m.monto;
  }
  return { ingresos: redondear(ingresos), gastos: redondear(gastos), ahorro: redondear(ingresos - gastos) };
}

export function gastoPorCategoria(movs: Mov[]) {
  const suma = new Map<string, number>();
  for (const m of movs) if (m.tipo === "gasto") suma.set(m.categoria, (suma.get(m.categoria) ?? 0) + m.monto);
  return [...suma.entries()]
    .map(([id, total]) => ({ id, total: redondear(total) }))
    .sort((a, b) => b.total - a.total);
}

/** Gasto acumulado día por día (para la curva del mes). */
export function gastoAcumulado(movs: Mov[], mes: string, hastaDia?: number) {
  const dias = diasDelMes(mes);
  const porDia = new Array<number>(dias).fill(0);
  for (const m of movs) if (m.tipo === "gasto") porDia[Number(m.fecha.slice(8, 10)) - 1] += m.monto;
  const limite = hastaDia ?? dias;
  let acumulado = 0;
  return porDia.slice(0, limite).map((v, i) => {
    acumulado += v;
    return { dia: i + 1, total: redondear(acumulado) };
  });
}

/** Regla 50/30/20 sobre lo que entró en el mes. */
export function regla503020(movs: Mov[]) {
  const { ingresos } = totalesMes(movs);
  let necesidades = 0;
  let gustos = 0;
  for (const m of movs) {
    if (m.tipo !== "gasto") continue;
    if (categoria(m.categoria)?.grupo === "necesidad") necesidades += m.monto;
    else gustos += m.monto;
  }
  const ahorro = Math.max(0, ingresos - necesidades - gustos);
  const pct = (v: number) => (ingresos > 0 ? Math.round((v / ingresos) * 100) : 0);
  return {
    ingresos,
    filas: [
      { nombre: "Necesidades", valor: redondear(necesidades), pct: pct(necesidades), meta: 50, bien: pct(necesidades) <= 50 },
      { nombre: "Gustos", valor: redondear(gustos), pct: pct(gustos), meta: 30, bien: pct(gustos) <= 30 },
      { nombre: "Ahorro", valor: redondear(ahorro), pct: pct(ahorro), meta: 20, bien: pct(ahorro) >= 20 },
    ],
  };
}

export type EstadoPresupuesto = {
  categoria: string;
  limite: number;
  gastado: number;
  pct: number;
  estado: "bien" | "cerca" | "pasado";
};

export function estadoPresupuestos(presupuestos: Presupuesto[], movs: Mov[]): EstadoPresupuesto[] {
  const gastos = new Map(gastoPorCategoria(movs).map((g) => [g.id, g.total]));
  return presupuestos
    .map((p) => {
      const gastado = gastos.get(p.categoria) ?? 0;
      const pct = p.limite > 0 ? Math.round((gastado / p.limite) * 100) : 0;
      return {
        categoria: p.categoria,
        limite: p.limite,
        gastado,
        pct,
        estado: pct >= 100 ? "pasado" : pct >= 80 ? "cerca" : "bien",
      } as EstadoPresupuesto;
    })
    .sort((a, b) => b.pct - a.pct);
}

const FIJAS = new Set(["vivienda", "servicios", "deudas", "educacion"]);

export type Observacion = { tono: "alerta" | "bien" | "dato"; texto: string };

/**
 * «Lo que dice tu mes»: frases cortas calculadas con reglas, en orden de importancia.
 * `dia` es el día de hoy dentro del mes (o el último día si el mes ya pasó).
 */
export function observaciones(opciones: {
  mes: string;
  dia: number;
  movs: Mov[];
  movsMesAnterior: Mov[];
  presupuestos: Presupuesto[];
  inflacion12m: number | null;
  ahorroTotal: number;
}): Observacion[] {
  const { mes, dia, movs, movsMesAnterior, presupuestos, inflacion12m, ahorroTotal } = opciones;
  const lista: Observacion[] = [];
  const soles = (n: number) => `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const { ingresos, gastos } = totalesMes(movs);
  const dias = diasDelMes(mes);

  if (movs.length === 0) {
    return [{ tono: "dato", texto: "Todavía no hay movimientos este mes. Registra tu ingreso y tus gastos para ver cómo va." }];
  }

  for (const p of estadoPresupuestos(presupuestos, movs)) {
    const nombre = categoria(p.categoria)?.nombre ?? p.categoria;
    if (p.estado === "pasado") {
      lista.push({ tono: "alerta", texto: `Pasaste tu presupuesto de ${nombre}: llevas ${soles(p.gastado)} de ${soles(p.limite)}.` });
    } else if (p.estado === "cerca" && dia < dias) {
      lista.push({
        tono: "alerta",
        texto: `Ya usaste el ${p.pct} % de ${nombre} y faltan ${dias - dia} días. Te quedan ${soles(p.limite - p.gastado)}.`,
      });
    }
  }

  if (ingresos > 0 && dia < dias && dia >= 5) {
    // Los gastos fijos (alquiler, servicios, cuotas) se pagan una vez al mes: no se proyectan.
    const fijos = movs
      .filter((m) => m.tipo === "gasto" && FIJAS.has(m.categoria))
      .reduce((a, m) => a + m.monto, 0);
    const proyectado = fijos + ((gastos - fijos) / dia) * dias;
    if (proyectado > ingresos) {
      lista.push({
        tono: "alerta",
        texto: `A este ritmo vas a gastar unos ${soles(proyectado)} este mes, más de lo que entró (${soles(ingresos)}).`,
      });
    } else {
      lista.push({
        tono: "bien",
        texto: `A este ritmo terminarías el mes con unos ${soles(ingresos - proyectado)} libres para ahorrar.`,
      });
    }
  }

  const antes = new Map(gastoPorCategoria(movsMesAnterior).map((g) => [g.id, g.total]));
  let mayorSubida: { id: string; pct: number; diferencia: number } | null = null;
  for (const g of gastoPorCategoria(movs)) {
    const previo = antes.get(g.id);
    if (!previo || previo < 20) continue;
    const pct = Math.round(((g.total - previo) / previo) * 100);
    if (pct >= 25 && (!mayorSubida || pct > mayorSubida.pct)) mayorSubida = { id: g.id, pct, diferencia: g.total - previo };
  }
  if (mayorSubida) {
    lista.push({
      tono: "dato",
      texto: `Gastaste ${mayorSubida.pct} % más en ${categoria(mayorSubida.id)?.nombre ?? mayorSubida.id} que el mes pasado (${soles(mayorSubida.diferencia)} más).`,
    });
  }

  const gustos = movs
    .filter((m) => m.tipo === "gasto" && categoria(m.categoria)?.grupo === "gusto")
    .reduce((a, m) => a + m.monto, 0);
  if (ingresos > 0 && gustos / ingresos > 0.3) {
    lista.push({
      tono: "dato",
      texto: `Los gustos ya son el ${Math.round((gustos / ingresos) * 100)} % de tu ingreso. La regla 50/30/20 sugiere no pasar del 30 %.`,
    });
  }

  if (inflacion12m !== null && ahorroTotal > 0) {
    const perdida = ahorroTotal * (inflacion12m / 100);
    lista.push({
      tono: "dato",
      texto: `Con la inflación actual (${inflacion12m.toLocaleString("es-PE")} % al año, BCRP), tus ${soles(ahorroTotal)} pierden unos ${soles(perdida)} de valor en un año si no generan intereses.`,
    });
  }

  if (ingresos === 0) {
    lista.push({ tono: "dato", texto: "No registraste ingresos este mes, así que no se puede comparar con la regla 50/30/20." });
  }

  return lista.slice(0, 4);
}

export function categoriasSinPresupuesto(presupuestos: Presupuesto[]) {
  const con = new Set(presupuestos.map((p) => p.categoria));
  return CATEGORIAS_GASTO.filter((c) => !con.has(c.id));
}
