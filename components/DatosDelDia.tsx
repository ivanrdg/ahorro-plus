import { connection } from "next/server";
import { obtenerIndicadoresBcrp, obtenerTipoDeCambio } from "@/lib/economia";
import { periodoBcrp, porcentaje, tasa } from "@/lib/formato";

type Dato = { titulo: string; valor: string; detalle: string; alerta?: boolean };

/** Franja con los números del día, como la pizarra de una casa de cambio. */
export async function DatosDelDia() {
  await connection();
  const [cambio, bcrp] = await Promise.allSettled([obtenerTipoDeCambio("USD"), obtenerIndicadoresBcrp()]);

  const inflacion = bcrp.status === "fulfilled" ? bcrp.value.inflacion12m : null;
  const referencia = bcrp.status === "fulfilled" ? bcrp.value.tasaReferencia : null;

  const datos: Dato[] = [
    cambio.status === "fulfilled" && cambio.value.tasas.PEN
      ? { titulo: "Dólar", valor: `S/ ${tasa(cambio.value.tasas.PEN)}`, detalle: "por cada US$ 1, según ExchangeRate-API" }
      : { titulo: "Dólar", valor: "—", detalle: "ExchangeRate-API no respondió" },
    referencia
      ? { titulo: "Tasa de referencia", valor: porcentaje(referencia.valor), detalle: `BCRP, ${periodoBcrp(referencia.periodo)}` }
      : { titulo: "Tasa de referencia", valor: "—", detalle: "El BCRP no respondió" },
    inflacion
      ? {
          titulo: "Inflación en 12 meses",
          valor: porcentaje(inflacion.valor),
          detalle: `BCRP, ${periodoBcrp(inflacion.periodo)}. La meta es de 1 % a 3 %.`,
          alerta: inflacion.valor > 3,
        }
      : { titulo: "Inflación en 12 meses", valor: "—", detalle: "El BCRP no respondió" },
  ];

  return <Pizarra datos={datos} />;
}

export function DatosCargando() {
  return (
    <Pizarra
      datos={["Dólar", "Tasa de referencia", "Inflación en 12 meses"].map((titulo) => ({
        titulo,
        valor: "…",
        detalle: "Consultando",
      }))}
    />
  );
}

function Pizarra({ datos }: { datos: Dato[] }) {
  return (
    <dl className="grid divide-y divide-oscuro-texto/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {datos.map((d) => (
        <div key={d.titulo} className="py-5 sm:px-8 sm:py-2 sm:first:pl-0">
          <dt className="text-sm font-semibold text-oscuro-texto/75">{d.titulo}</dt>
          <dd className={`cifra mt-1 text-4xl ${d.alerta ? "text-oscuro-acento" : "text-oscuro-texto"}`}>{d.valor}</dd>
          <dd className="mt-1 text-sm text-oscuro-texto/70">{d.detalle}</dd>
        </div>
      ))}
    </dl>
  );
}
