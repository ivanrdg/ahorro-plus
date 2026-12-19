import { describe, expect, test } from "bun:test";
import {
  aCentimos,
  aSoles,
  calcularSaldo,
  tieneFondos,
} from "./saldos";

describe("Motor financiero", () => {
  test("convierte soles a céntimos", () => {
    expect(aCentimos(1500.25)).toBe(150025);
  });

  test("convierte céntimos a soles", () => {
    expect(aSoles(150025)).toBe(1500.25);
  });

  test("respeta el saldo inicial", () => {
    expect(calcularSaldo(1500, 0, 0, 0, 0).saldo)
      .toBe(1500);
  });

  test("descuenta los gastos", () => {
    expect(calcularSaldo(1500, 0, 200, 0, 0).saldo)
      .toBe(1300);
  });

  test("incrementa los ingresos", () => {
    expect(calcularSaldo(1500, 500, 0, 0, 0).saldo)
      .toBe(2000);
  });

  test("procesa transferencias entrantes", () => {
    expect(calcularSaldo(1500, 0, 0, 300, 0).saldo)
      .toBe(1800);
  });

  test("procesa transferencias salientes", () => {
    expect(calcularSaldo(1500, 0, 0, 0, 300).saldo)
      .toBe(1200);
  });

  test("la reserva no modifica el saldo contable", () => {
    const resultado = calcularSaldo(
      1500, 0, 0, 0, 0, 50
    );

    expect(resultado.saldo).toBe(1500);
    expect(resultado.reservado).toBe(50);
    expect(resultado.disponible).toBe(1450);
  });

  test("liberar una reserva aumenta el disponible", () => {
    const resultado = calcularSaldo(
      1500, 0, 0, 0, 0, 30
    );

    expect(resultado.disponible).toBe(1470);
  });

  test("rechaza gastos superiores al disponible", () => {
    expect(tieneFondos(1450, 1500)).toBe(false);
  });

  test("permite utilizar todo el saldo disponible", () => {
    expect(tieneFondos(1450, 1450)).toBe(true);
  });

  test("rechaza operaciones sin fondos", () => {
    expect(tieneFondos(0, 1)).toBe(false);
  });

  test("rechaza montos negativos y cero", () => {
    expect(tieneFondos(100, -10)).toBe(false);
    expect(tieneFondos(100, 0)).toBe(false);
  });

  test("mantiene precisión monetaria", () => {
    expect(calcularSaldo(0.1, 0.2, 0, 0, 0).saldo)
      .toBe(0.3);
  });

  test("conserva las deudas registradas", () => {
    expect(calcularSaldo(-500, 0, 100, 0, 0).saldo)
      .toBe(-600);
  });

  test("rechaza reservas negativas", () => {
    expect(() => calcularSaldo(
      1500, 0, 0, 0, 0, -50
    )).toThrow();
  });
});