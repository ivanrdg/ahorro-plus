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

function tasaValida(valor: number | undefined) {
  return typeof valor === "number" &&
    Number.isFinite(valor) &&
    valor > 0;
}

/** Convierte entre monedas usando tasas con base USD. */
export default function Convertidor({
  tasas,
  actualizado,
}: {
  tasas: Record<string, number>;
  actualizado?: string;
}) {
  const disponibles = Object.keys(MONEDAS).filter(
    (c) => tasaValida(tasas[c])
  );

  const [monto, setMonto] = useState("100");

  const [desde, setDesde] = useState(
    disponibles.includes("USD")
      ? "USD"
      : disponibles[0] ?? ""
  );

  const [hacia, setHacia] = useState(
    disponibles.includes("PEN")
      ? "PEN"
      : disponibles[1] ?? disponibles[0] ?? ""
  );

  const id = useId();

  const numero = Number(monto.replace(",", "."));

  const valido =
    monto.trim() !== "" &&
    Number.isFinite(numero) &&
    numero >= 0;

  const monedasValidas =
    tasaValida(tasas[desde]) &&
    tasaValida(tasas[hacia]);

  const directa = monedasValidas
    ? tasas[hacia] / tasas[desde]
    : null;

  const inversa = monedasValidas
    ? tasas[desde] / tasas[hacia]
    : null;

  const conversion =
    valido && directa !== null
      ? numero * directa
      : null;

  const resultado =
    conversion !== null && Number.isFinite(conversion)
      ? conversion
      : null;

  const fecha = actualizado
    ? new Date(actualizado)
    : null;

  const fechaFormateada =
    fecha && Number.isFinite(fecha.getTime())
      ? fecha.toLocaleString("es-PE", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "America/Lima",
        })
      : null;

  function intercambiar() {
    setDesde(hacia);
    setHacia(desde);
  }

  return (
    <section
      aria-labelledby={`${id}-t`}
      className="tarjeta @container min-w-0 p-5 sm:p-8"
    >
      <h2
        id={`${id}-t`}
        className="titular text-xl font-extrabold"
      >
        Convertidor
      </h2>

      {disponibles.length < 2 ? (
        <p className="mt-4 text-sm text-gasto">
          No hay suficientes tasas de cambio disponibles.
          Intenta nuevamente en unos minutos.
        </p>
      ) : (
        <>
          <div className="mt-5 grid min-w-0 gap-4 @min-[36rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @min-[36rem]:items-end">

            <div className="grid min-w-0 gap-2">
              <label
                htmlFor={`${id}-monto`}
                className="text-sm font-semibold"
              >
                Monto
              </label>

              <input
                id={`${id}-monto`}
                inputMode="decimal"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                aria-invalid={!valido}
                aria-describedby={
                  !valido ? `${id}-error` : undefined
                }
                className="campo min-w-0 w-full tabular-nums"
              />

              <label
                htmlFor={`${id}-desde`}
                className="sr-only"
              >
                Moneda de origen
              </label>

              <select
                id={`${id}-desde`}
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                className="campo min-w-0 w-full"
              >
                {disponibles.map((c) => (
                  <option key={c} value={c}>
                    {c}: {MONEDAS[c]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={intercambiar}
              aria-label="Intercambiar monedas"
              title="Intercambiar monedas"
              className="grid size-11 cursor-pointer place-items-center justify-self-center rounded-lg border-2 border-linea transition-colors hover:border-tinta @min-[36rem]:mb-1"
            >
              <ArrowDownUp
                aria-hidden
                className="size-5 @min-[36rem]:rotate-90"
              />
            </button>

            <div className="grid min-w-0 gap-2">
              <p
                className="text-sm font-semibold"
                id={`${id}-res`}
              >
                Resultado
              </p>

              <output
                aria-labelledby={`${id}-res`}
                aria-live="polite"
                className="cifra block min-h-12 min-w-0 rounded-lg bg-acento-suave px-4 py-3 text-[clamp(1.25rem,4cqw,1.75rem)] leading-tight [overflow-wrap:anywhere]"
              >
                {resultado === null
                  ? "—"
                  : tasa(resultado, 2)}
              </output>

              <label
                htmlFor={`${id}-hacia`}
                className="sr-only"
              >
                Moneda de destino
              </label>

              <select
                id={`${id}-hacia`}
                value={hacia}
                onChange={(e) => setHacia(e.target.value)}
                className="campo min-w-0 w-full"
              >
                {disponibles.map((c) => (
                  <option key={c} value={c}>
                    {c}: {MONEDAS[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!valido ? (
            <p
              id={`${id}-error`}
              className="mt-3 text-sm text-gasto"
            >
              Ingresa un monto válido mayor o igual a cero.
            </p>
          ) : resultado === null ? (
            <p className="mt-3 text-sm text-gasto">
              No se pudo calcular la conversión.
              Verifica el monto y las monedas seleccionadas.
            </p>
          ) : null}

          {directa !== null &&
            inversa !== null &&
            Number.isFinite(directa) &&
            Number.isFinite(inversa) && (
              <div className="mt-6 grid gap-1 border-t border-linea pt-5">
                <p className="font-semibold tabular-nums [overflow-wrap:anywhere]">
                  1 {desde} = {tasa(directa, 6)} {hacia}
                </p>

                <p className="text-sm text-apagado tabular-nums [overflow-wrap:anywhere]">
                  1 {hacia} = {tasa(inversa, 6)} {desde}
                </p>
              </div>
            )}

          <div className="mt-5 grid gap-2 rounded-xl border border-linea p-4 text-sm">
            <p className="font-semibold">
              Fuente: ExchangeRate-API
            </p>

            <p className="text-apagado">
              {fechaFormateada
                ? `Última actualización: ${fechaFormateada}`
                : "Fecha de actualización no disponible."}
            </p>

            <p className="text-apagado">
              Tipo de cambio referencial. Los bancos y las
              casas de cambio pueden aplicar tasas y
              comisiones diferentes.
            </p>
          </div>
        </>
      )}
    </section>
  );
}