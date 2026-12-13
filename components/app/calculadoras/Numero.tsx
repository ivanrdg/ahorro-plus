"use client";

import { useId } from "react";

/** Campo numérico con prefijo o sufijo (S/, %, meses). Devuelve null si no es válido. */
export function leer(valor: string, min = 0, max = Infinity) {
  const n = Number(valor.replace(",", "."));
  return valor.trim() !== "" && Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export default function Numero({
  etiqueta,
  valor,
  cambiar,
  prefijo,
  sufijo,
  ayuda,
  min = 0,
  max = Infinity,
  error = "Ingresa un número válido.",
}: {
  etiqueta: string;
  valor: string;
  cambiar: (v: string) => void;
  prefijo?: string;
  sufijo?: string;
  ayuda?: string;
  min?: number;
  max?: number;
  error?: string;
}) {
  const id = useId();
  const invalido = leer(valor, min, max) === null;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {etiqueta}
      </label>
      <div className="mt-1 flex items-center rounded-xl border border-linea bg-superficie transition-colors focus-within:border-tinta/60 has-aria-invalid:border-gasto">
        {prefijo && <span className="pl-4 font-semibold text-apagado">{prefijo}</span>}
        <input
          id={id}
          inputMode="decimal"
          value={valor}
          onChange={(e) => cambiar(e.target.value)}
          aria-invalid={invalido}
          aria-describedby={invalido ? `${id}-e` : ayuda ? `${id}-a` : undefined}
          className="min-h-11 w-full min-w-0 bg-transparent px-3 text-base tabular-nums outline-none"
        />
        {sufijo && <span className="shrink-0 pr-4 text-sm whitespace-nowrap text-apagado">{sufijo}</span>}
      </div>
      {invalido ? (
        <p id={`${id}-e`} className="mt-1 text-sm text-gasto">
          {error}
        </p>
      ) : (
        ayuda && (
          <p id={`${id}-a`} className="mt-1 text-sm text-apagado">
            {ayuda}
          </p>
        )
      )}
    </div>
  );
}
