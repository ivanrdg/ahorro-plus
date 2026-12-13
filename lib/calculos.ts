/** Cálculos financieros de las calculadoras. Funciones puras, probadas en lib/calculos.test.ts. */

/** Tasa efectiva mensual a partir de la anual (TEA en %). */
export function temDesdeTea(teaPct: number) {
  return (1 + teaPct / 100) ** (1 / 12) - 1;
}

export type Cuota = { mes: number; saldoInicial: number; interes: number; amortizacion: number; seguro: number; comision: number; pago: number };

export type Credito = {
  cuota: number; // cuota fija (capital + interés)
  pagoPromedio: number; // con seguro y comisión
  totalPagado: number;
  totalIntereses: number;
  totalCostos: number; // seguro + comisiones
  tcea: number; // en %
  cronograma: Cuota[];
};

/**
 * Préstamo con cuotas fijas (método francés), como los que muestran los bancos
 * peruanos. El seguro de desgravamen se cobra sobre el saldo de cada mes.
 */
export function simularCredito({
  monto,
  teaPct,
  meses,
  seguroMensualPct = 0,
  comisionMensual = 0,
}: {
  monto: number;
  teaPct: number;
  meses: number;
  seguroMensualPct?: number;
  comisionMensual?: number;
}): Credito {
  const tem = temDesdeTea(teaPct);
  const cuota = tem === 0 ? monto / meses : (monto * tem) / (1 - (1 + tem) ** -meses);
  const cronograma: Cuota[] = [];
  let saldo = monto;
  for (let mes = 1; mes <= meses; mes++) {
    const interes = saldo * tem;
    const amortizacion = mes === meses ? saldo : cuota - interes;
    const seguro = saldo * (seguroMensualPct / 100);
    const pago = amortizacion + interes + seguro + comisionMensual;
    cronograma.push({ mes, saldoInicial: saldo, interes, amortizacion, seguro, comision: comisionMensual, pago });
    saldo -= amortizacion;
  }
  const totalPagado = cronograma.reduce((s, c) => s + c.pago, 0);
  const totalIntereses = cronograma.reduce((s, c) => s + c.interes, 0);
  const totalCostos = totalPagado - monto - totalIntereses;
  const tirMensual = tir(monto, cronograma.map((c) => c.pago));
  return {
    cuota,
    pagoPromedio: totalPagado / meses,
    totalPagado,
    totalIntereses,
    totalCostos,
    tcea: ((1 + tirMensual) ** 12 - 1) * 100,
    cronograma,
  };
}

/** Tasa mensual que iguala lo recibido con lo pagado (bisección; siempre converge aquí). */
export function tir(recibido: number, pagos: number[]) {
  const valor = (r: number) => pagos.reduce((s, p, i) => s + p / (1 + r) ** (i + 1), 0) - recibido;
  let bajo = 0;
  let alto = 1;
  if (valor(0) <= 0) return 0;
  for (let i = 0; i < 200; i++) {
    const medio = (bajo + alto) / 2;
    if (valor(medio) > 0) bajo = medio;
    else alto = medio;
  }
  return (bajo + alto) / 2;
}

export type AnioAhorro = { anio: number; aportado: number; intereses: number; total: number };

/** Ahorro con aporte mensual e interés compuesto mensual (TEA en %). */
export function proyectarAhorro({
  inicial,
  aporteMensual,
  teaPct,
  anios,
}: {
  inicial: number;
  aporteMensual: number;
  teaPct: number;
  anios: number;
}) {
  const tem = temDesdeTea(teaPct);
  let saldo = inicial;
  let aportado = inicial;
  const porAnio: AnioAhorro[] = [];
  for (let mes = 1; mes <= anios * 12; mes++) {
    saldo = saldo * (1 + tem) + aporteMensual;
    aportado += aporteMensual;
    if (mes % 12 === 0) porAnio.push({ anio: mes / 12, aportado, intereses: saldo - aportado, total: saldo });
  }
  return { total: saldo, aportado, intereses: saldo - aportado, porAnio };
}

/** Lo que podrás comprar con `monto` dentro de `anios` si la inflación se mantiene (en soles de hoy). */
export function poderDeCompra(monto: number, inflacionPct: number, anios: number) {
  return monto / (1 + inflacionPct / 100) ** anios;
}

/** Cuánto costará dentro de `anios` algo que hoy cuesta `monto`. */
export function precioFuturo(monto: number, inflacionPct: number, anios: number) {
  return monto * (1 + inflacionPct / 100) ** anios;
}
