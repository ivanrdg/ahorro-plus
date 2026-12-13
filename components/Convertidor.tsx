"use client";

import { useId, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { tasa } from "@/lib/formato";

const MONEDAS: Record<string, string> = {
  PEN: "Sol peruano",
  USD: "Dólar estadounidense",
  EUR: "Euro",
  CLP: "Peso chileno",
  COP: "Peso colombiano",
  MXN: "Peso mexicano",
  ARS: "Peso argentino",
  BRL: "Real brasileño",
};

/** Convierte entre monedas usando tasas con base USD. */
export default function Convertidor({ tasas }: { tasas: Record<string, number> }) {
  const disponibles = Object.keys(MONEDAS).filter((c) => tasas[c]);
  const [monto, setMonto] = useState("100");
  const [desde, setDesde] = useState("USD");
  const [hacia, setHacia] = useState("PEN");
  const id = useId();

  const numero = Number(monto);
  const valido = monto !== "" && Number.isFinite(numero) && numero >= 0;
  const resultado = valido ? (numero / tasas[desde]) * tasas[hacia] : null;

  return (
    <section aria-labelledby={`${id}-t`} className="tarjeta p-6 sm:p-8">
      <h2 id={`${id}-t`} className="titular text-xl font-extrabold">
        Convertidor
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div className="grid gap-2">
          <label htmlFor={`${id}-monto`} className="text-sm font-semibold">
            Monto
          </label>
          <input
            id={`${id}-monto`}
            type="number"
            inputMode="decimal"
            min="0"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            aria-invalid={!valido}
            className="campo tabular-nums"
          />
          <label htmlFor={`${id}-desde`} className="sr-only">
            Moneda de origen
          </label>
          <select id={`${id}-desde`} value={desde} onChange={(e) => setDesde(e.target.value)} className="campo">
            {disponibles.map((c) => (
              <option key={c} value={c}>
                {c}: {MONEDAS[c]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setDesde(hacia);
            setHacia(desde);
          }}
          aria-label="Intercambiar monedas"
          className="grid size-11 cursor-pointer place-items-center self-center rounded-lg border-2 border-linea transition-colors hover:border-tinta sm:mb-1"
        >
          <ArrowDownUp aria-hidden className="size-5 sm:rotate-90" />
        </button>

        <div className="grid gap-2">
          <p className="text-sm font-semibold" id={`${id}-res`}>
            Resultado
          </p>
          <output
            aria-labelledby={`${id}-res`}
            aria-live="polite"
            className="cifra flex min-h-12 items-center rounded-lg bg-acento-suave px-4 text-2xl"
          >
            {resultado === null ? "—" : tasa(resultado, 2)}
          </output>
          <label htmlFor={`${id}-hacia`} className="sr-only">
            Moneda de destino
          </label>
          <select id={`${id}-hacia`} value={hacia} onChange={(e) => setHacia(e.target.value)} className="campo">
            {disponibles.map((c) => (
              <option key={c} value={c}>
                {c}: {MONEDAS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!valido && <p className="mt-3 text-sm text-gasto">Ingresa un monto válido.</p>}
    </section>
  );
}
