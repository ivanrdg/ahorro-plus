import { esCategoriaValida, TIPOS_CUENTA } from "@/lib/categorias";

export type Errores = Record<string, string>;
export type Resultado = { ok: boolean; mensaje: string; errores?: Errores; marca?: number };

import { hoyLima } from "@/lib/fechas";

export const INICIAL: Resultado = { ok: false, mensaje: "" };

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export function leerMonto(crudo: string, errores: Errores, campo = "monto", permitirCero = false) {
  const n = Number(crudo.replace(",", "."));
  if (!crudo) errores[campo] = "Ingresa un monto.";
  else if (!Number.isFinite(n) || n < 0 || (!permitirCero && n === 0)) errores[campo] = "El monto debe ser mayor que cero.";
  else if (n > 10_000_000) errores[campo] = "Revisa el monto: parece demasiado alto.";
  return Math.round(n * 100) / 100;
}

export function validarMovimiento(fd: FormData) {
  const errores: Errores = {};
  const tipo = texto(fd, "tipo");
  if (tipo !== "gasto" && tipo !== "ingreso" && tipo !== "transferencia") errores.tipo = "Elige un tipo.";
  const monto = leerMonto(texto(fd, "monto"), errores);

  if (!errores.monto && monto <= 0) {
    errores.monto = "El monto mínimo es 0.01.";
  }

  const monedaIngresada = texto(fd, "moneda");

  if (monedaIngresada !== "USD" && monedaIngresada !== "PEN") {
    errores.moneda = "Elige una moneda válida.";
  }

  const moneda = monedaIngresada === "USD" ? "USD" : "PEN";

  const cuentaId = texto(fd, "cuentaId");
  if (!cuentaId) errores.cuentaId = "Elige una cuenta.";
  const cuentaDestinoId = texto(fd, "cuentaDestinoId");
  let categoria = texto(fd, "categoria");
  if (tipo === "transferencia") {
    categoria = "transferencia";
    if (!cuentaDestinoId) errores.cuentaDestinoId = "Elige a qué cuenta pasa el dinero.";
    else if (cuentaDestinoId === cuentaId) errores.cuentaDestinoId = "Elige una cuenta distinta a la de origen.";
  } else if ((tipo === "gasto" || tipo === "ingreso") && !esCategoriaValida(categoria, tipo)) {
    errores.categoria = "Elige una categoría.";
  }
  let descripcion = texto(fd, "descripcion");
  if (descripcion.length > 60) errores.descripcion = "Usa 60 caracteres como máximo.";
  const fecha = texto(fd, "fecha");
  const fechaParseada = new Date(`${fecha}T00:00:00Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
    Number.isNaN(fechaParseada.getTime()) ||
    fechaParseada.toISOString().slice(0, 10) !== fecha
  ) {
    errores.fecha = "Elige una fecha válida.";
  } else if (fecha > hoyLima()) {
    errores.fecha = "La fecha no puede ser posterior a hoy.";
  }
  if (!descripcion) descripcion = "";
  return {
    errores,
    datos: {
      tipo: tipo as "gasto" | "ingreso" | "transferencia",
      monto,
      moneda,
      cuentaId,
      cuentaDestinoId: tipo === "transferencia" ? cuentaDestinoId : null,
      categoria,
      descripcion,
      fecha,
    },
  };
}


export function validarCuenta(fd: FormData) {
  const errores: Errores = {};

  const nombre = texto(fd, "nombre");

  if (!nombre) {
    errores.nombre = "Ingresa un nombre para la cuenta.";
  } else if (nombre.length > 40) {
    errores.nombre = "Usa 40 caracteres como máximo.";
  }

  const tipo = texto(fd, "tipo");
  if (tipo === "tarjeta") {
    errores.tipo = "Las tarjetas de crédito estarán disponibles próximamente.";
  }

  if (
    !Object.prototype.hasOwnProperty.call(
      TIPOS_CUENTA,
      tipo
    )
  ) {
    errores.tipo = "Elige un tipo de cuenta.";
  }

  const saldo = leerMonto(
    texto(fd, "saldoInicial") || "0",
    errores,
    "saldoInicial",
    true
  );

  let limiteCredito: number | null = null;

  if (tipo === "tarjeta") {
    limiteCredito = leerMonto(
      texto(fd, "limiteCredito"),
      errores,
      "limiteCredito"
    );

    if (
      !errores.limiteCredito &&
      limiteCredito <= 0
    ) {
      errores.limiteCredito =
        "La línea de crédito debe ser mayor que cero.";
    }

    if (
      !errores.saldoInicial &&
      !errores.limiteCredito &&
      saldo > limiteCredito
    ) {
      errores.saldoInicial =
        "La deuda inicial no puede superar la línea de crédito.";
    }
  }

  const saldoInicial =
    tipo === "tarjeta" ? -saldo : saldo;

  return {
    errores,
    datos: {
      nombre,
      tipo: tipo as keyof typeof TIPOS_CUENTA,
      saldoInicial,
      limiteCredito,
    },
  };
}


export function validarMeta(fd: FormData) {
  const errores: Errores = {};
  const nombre = texto(fd, "nombre");
  if (!nombre) errores.nombre = "Ponle un nombre, por ejemplo «Fondo de emergencia».";
  else if (nombre.length > 40) errores.nombre = "Usa 40 caracteres como máximo.";
  const objetivo = leerMonto(texto(fd, "objetivo"), errores, "objetivo");
  const fechaLimite = texto(fd, "fechaLimite") || null;
  if (fechaLimite && !/^\d{4}-\d{2}-\d{2}$/.test(fechaLimite)) errores.fechaLimite = "Elige una fecha válida.";
  return { errores, datos: { nombre, objetivo, fechaLimite } };
}

export const tieneErrores = (e: Errores) => Object.keys(e).length > 0;
