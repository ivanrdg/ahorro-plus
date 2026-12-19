export function aCentimos(monto: number | string): number {
  const valor = Number(monto);
  const centimos = Math.round(valor * 100);

  if (!Number.isFinite(valor) || !Number.isSafeInteger(centimos)) {
    throw new Error("Importe monetario inválido.");
  }

  return centimos;
}

export function aSoles(centimos: number): number {
  if (!Number.isSafeInteger(centimos)) {
    throw new Error("Importe en céntimos inválido.");
  }

  return centimos / 100;
}

export function calcularSaldo(
  saldoInicial: number | string,
  ingresos: number | string,
  gastos: number | string,
  transferenciasEntrantes: number | string,
  transferenciasSalientes: number | string,
  reservado: number | string = 0
) {
  const saldo =
    aCentimos(saldoInicial) +
    aCentimos(ingresos) -
    aCentimos(gastos) +
    aCentimos(transferenciasEntrantes) -
    aCentimos(transferenciasSalientes);

  const reserva = aCentimos(reservado);

  if (reserva < 0) {
    throw new Error("La reserva no puede ser negativa.");
  }

  return {
    saldo: aSoles(saldo),
    reservado: aSoles(reserva),
    disponible: aSoles(saldo - reserva),
  };
}

export function tieneFondos(
  disponible: number,
  monto: number
): boolean {
  const fondos = aCentimos(disponible);
  const solicitado = aCentimos(monto);

  return solicitado > 0 && fondos >= solicitado;
}