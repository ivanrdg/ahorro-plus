/** Fechas en hora de Lima, como texto AAAA-MM-DD (lo que guarda Postgres en `date`). */
const formatoDia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" });

export function hoyLima(ahora = new Date()) {
  return formatoDia.format(ahora);
}

/** «2026-12» */
export function mesDe(fecha: string) {
  return fecha.slice(0, 7);
}

export function esMesValido(mes: string | undefined): mes is string {
  return !!mes && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes);
}

export function moverMes(mes: string, delta: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function diasDelMes(mes: string) {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m, 0)).getUTCDate();
}

export function rangoMes(mes: string) {
  return { desde: `${mes}-01`, hasta: `${mes}-${String(diasDelMes(mes)).padStart(2, "0")}` };
}

const nombreMes = new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "UTC" });
/** «diciembre de 2026» */
export function nombreDelMes(mes: string) {
  return nombreMes.format(new Date(`${mes}-15T12:00:00Z`));
}

const diaCorto = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "UTC" });
/** «12 dic» */
export function diaCortoDe(fecha: string) {
  return diaCorto.format(new Date(`${fecha}T12:00:00Z`)).replace(".", "");
}
