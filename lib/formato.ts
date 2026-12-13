export const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

export function porcentaje(valor: number, decimales = 2) {
  return `${valor.toLocaleString("es-PE", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })} %`;
}

export function tasa(valor: number, decimales = 3) {
  return valor.toLocaleString("es-PE", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

const MESES: Record<string, string> = {
  ene: "enero",
  feb: "febrero",
  mar: "marzo",
  abr: "abril",
  may: "mayo",
  jun: "junio",
  jul: "julio",
  ago: "agosto",
  sep: "septiembre",
  set: "septiembre",
  oct: "octubre",
  nov: "noviembre",
  dic: "diciembre",
};

/** «Nov.2026» (formato de BCRPData) → «noviembre de 2026». */
export function periodoBcrp(periodo: string) {
  const m = /^([A-Za-z]{3})\.?\s*(\d{4})$/.exec(periodo.trim());
  if (!m) return periodo;
  const mes = MESES[m[1].toLowerCase()];
  return mes ? `${mes} de ${m[2]}` : periodo;
}
