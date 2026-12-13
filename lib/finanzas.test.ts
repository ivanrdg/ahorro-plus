import { describe, expect, test } from "bun:test";
import { estadoPresupuestos, gastoAcumulado, observaciones, regla503020, totalesMes, type Mov } from "./finanzas";

let n = 0;
const mov = (tipo: Mov["tipo"], categoria: string, monto: number, fecha = "2026-12-05"): Mov => ({
  id: String(++n),
  tipo,
  categoria,
  descripcion: "",
  monto,
  moneda: "PEN",
  montoOriginal: null,
  fecha,
  cuentaId: "a",
  cuentaDestinoId: null,
});

describe("totalesMes", () => {
  test("las transferencias no cuentan como ingreso ni gasto", () => {
    const t = totalesMes([mov("ingreso", "sueldo", 2000), mov("gasto", "comida", 300), mov("transferencia", "transferencia", 500)]);
    expect(t).toEqual({ ingresos: 2000, gastos: 300, ahorro: 1700 });
  });
});

describe("regla503020", () => {
  test("separa necesidades y gustos según la categoría", () => {
    const r = regla503020([mov("ingreso", "sueldo", 1000), mov("gasto", "vivienda", 600), mov("gasto", "salidas", 100)]);
    expect(r.filas.map((f) => f.pct)).toEqual([60, 10, 30]);
    expect(r.filas[0].bien).toBe(false);
    expect(r.filas[2].bien).toBe(true);
  });
});

describe("estadoPresupuestos", () => {
  test("marca cerca desde el 80 % y pasado desde el 100 %", () => {
    const e = estadoPresupuestos(
      [
        { categoria: "comida", limite: 100 },
        { categoria: "salidas", limite: 100 },
        { categoria: "compras", limite: 100 },
      ],
      [mov("gasto", "comida", 85), mov("gasto", "salidas", 120), mov("gasto", "compras", 10)],
    );
    expect(Object.fromEntries(e.map((x) => [x.categoria, x.estado]))).toEqual({ comida: "cerca", salidas: "pasado", compras: "bien" });
  });
});

describe("gastoAcumulado", () => {
  test("acumula por día hasta el día pedido", () => {
    const g = gastoAcumulado([mov("gasto", "comida", 10, "2026-12-01"), mov("gasto", "comida", 5, "2026-12-03")], "2026-12", 4);
    expect(g.map((p) => p.total)).toEqual([10, 10, 15, 15]);
  });
});

describe("observaciones", () => {
  test("avisa cuando el ritmo de gasto supera lo que entró", () => {
    const lista = observaciones({
      mes: "2026-12",
      dia: 10,
      movs: [mov("ingreso", "sueldo", 1000), mov("gasto", "comida", 600)],
      movsMesAnterior: [],
      presupuestos: [],
      inflacion12m: null,
      ahorroTotal: 0,
    });
    expect(lista[0].tono).toBe("alerta");
    expect(lista[0].texto).toContain("A este ritmo");
  });

  test("sin movimientos invita a registrar", () => {
    const lista = observaciones({ mes: "2026-12", dia: 3, movs: [], movsMesAnterior: [], presupuestos: [], inflacion12m: 2, ahorroTotal: 0 });
    expect(lista).toHaveLength(1);
  });
});

describe("proyección", () => {
  test("el alquiler no se multiplica por los días del mes", () => {
    const lista = observaciones({
      mes: "2026-12",
      dia: 10,
      movs: [mov("ingreso", "sueldo", 2000), mov("gasto", "vivienda", 800), mov("gasto", "comida", 100)],
      movsMesAnterior: [],
      presupuestos: [],
      inflacion12m: null,
      ahorroTotal: 0,
    });
    // 800 fijos + 100/10*31 = 1110 → le sobra
    expect(lista[0].tono).toBe("bien");
  });
});
