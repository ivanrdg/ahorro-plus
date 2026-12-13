import { esCategoriaValida, TIPOS_CUENTA } from "@/lib/categorias";

export type Errores = Record<string, string>;
export type Resultado = { ok: boolean; mensaje: string; errores?: Errores; marca?: number };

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
  const moneda = texto(fd, "moneda") === "USD" ? "USD" : "PEN";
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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha))) errores.fecha = "Elige una fecha válida.";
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
  if (!nombre) errores.nombre = "Ponle un nombre, por ejemplo «BCP sueldo».";
  else if (nombre.length > 40) errores.nombre = "Usa 40 caracteres como máximo.";
  const tipo = texto(fd, "tipo");
  if (!(tipo in TIPOS_CUENTA)) errores.tipo = "Elige un tipo de cuenta.";
  const crudo = texto(fd, "saldoInicial") || "0";
  const n = Number(crudo.replace(",", "."));
  if (!Number.isFinite(n) || Math.abs(n) > 10_000_000) errores.saldoInicial = "Ingresa un saldo válido.";
  // En una tarjeta, lo que ya se debe se escribe en positivo y se guarda en negativo.
  const saldoInicial = Math.round((tipo === "tarjeta" ? -Math.abs(n) : n) * 100) / 100;
  return { errores, datos: { nombre, tipo: tipo as keyof typeof TIPOS_CUENTA, saldoInicial } };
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
