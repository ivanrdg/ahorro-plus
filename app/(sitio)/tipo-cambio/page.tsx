import type { Metadata } from "next";
import { connection } from "next/server";
import Convertidor from "@/components/Convertidor";
import EncabezadoPagina from "@/components/EncabezadoPagina";
import { obtenerTipoDeCambio } from "@/lib/economia";
import { tasa } from "@/lib/formato";

export const metadata: Metadata = { title: "Tipo de cambio" };

export default async function TipoCambio() {
  await connection();
  // Si falla, el error lo muestra app/tipo-cambio/error.tsx; mientras carga, loading.tsx.
  const { tasas, actualizado } = await obtenerTipoDeCambio("USD");

  const fecha = new Date(actualizado).toLocaleString("es-PE", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Lima",
  });

  return (
    <div className="contenedor">
      <EncabezadoPagina titulo="Tipo de cambio">
        <p>Cuánto vale hoy el dólar en soles, y una calculadora para tus compras en otra moneda.</p>
      </EncabezadoPagina>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="flex flex-col justify-between rounded-tarjeta bg-oscuro p-6 text-oscuro-texto sm:p-8">
          <h2 className="font-semibold text-oscuro-texto/80">Por cada dólar estadounidense</h2>
          <p className="cifra mt-3 text-[clamp(3.4rem,8vw,5rem)] leading-none text-oscuro-acento">
            <span className="text-[0.45em] text-oscuro-texto">S/ </span>
            {tasa(tasas.PEN)}
          </p>
          <p className="mt-8 text-sm text-oscuro-texto/75">
            Tasa de referencia del mercado, actualizada el {fecha} (ExchangeRate-API). Las casas de cambio y los bancos
            compran un poco más barato y venden un poco más caro.
          </p>
        </section>
        <Convertidor
          tasas={tasas}
          actualizado={actualizado}
        />
      </div>
    </div>
  );
}
