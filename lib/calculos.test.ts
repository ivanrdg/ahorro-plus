import { describe, expect, test } from "bun:test";
import { poderDeCompra, proyectarAhorro, simularCredito, temDesdeTea, tir } from "./calculos";

describe("temDesdeTea", () => {
  test("12 meses de la TEM reconstruyen la TEA", () => {
    expect((1 + temDesdeTea(30)) ** 12 - 1).toBeCloseTo(0.3, 10);
  });
});

describe("simularCredito", () => {
  test("sin costos extra, la TCEA es igual a la TEA", () => {
    const r = simularCredito({ monto: 5000, teaPct: 45, meses: 12 });
    expect(r.tcea).toBeCloseTo(45, 4);
    expect(r.cronograma.at(-1)!.saldoInicial - r.cronograma.at(-1)!.amortizacion).toBeCloseTo(0, 6);
  });

  test("el seguro y la comisión suben la TCEA por encima de la TEA", () => {
    const r = simularCredito({ monto: 5000, teaPct: 45, meses: 12, seguroMensualPct: 0.08, comisionMensual: 5 });
    expect(r.tcea).toBeGreaterThan(45);
    expect(r.totalCostos).toBeGreaterThan(0);
  });

  test("la suma de amortizaciones es el monto prestado", () => {
    const r = simularCredito({ monto: 1200, teaPct: 20, meses: 6 });
    expect(r.cronograma.reduce((s, c) => s + c.amortizacion, 0)).toBeCloseTo(1200, 8);
  });

  test("tasa cero reparte el monto en partes iguales", () => {
    const r = simularCredito({ monto: 1200, teaPct: 0, meses: 12 });
    expect(r.cuota).toBe(100);
    expect(r.tcea).toBe(0);
  });
});

describe("tir", () => {
  test("encuentra la tasa de un pago único", () => {
    expect(tir(100, [110])).toBeCloseTo(0.1, 8);
  });
});

describe("proyectarAhorro", () => {
  test("sin interés, el total es lo aportado", () => {
    const r = proyectarAhorro({ inicial: 100, aporteMensual: 50, teaPct: 0, anios: 2 });
    expect(r.total).toBeCloseTo(1300, 8);
    expect(r.intereses).toBeCloseTo(0, 8);
  });

  test("con interés, gana más de lo aportado", () => {
    const r = proyectarAhorro({ inicial: 1000, aporteMensual: 0, teaPct: 10, anios: 1 });
    expect(r.total).toBeCloseTo(1100, 6);
    expect(r.porAnio).toHaveLength(1);
  });
});

describe("poderDeCompra", () => {
  test("con 10 % de inflación, S/ 110 del próximo año valen S/ 100 de hoy", () => {
    expect(poderDeCompra(110, 10, 1)).toBeCloseTo(100, 8);
  });
});
