"use client";

import { useState } from "react";
import { poderDeCompra, precioFuturo } from "@/lib/calculos";
import { soles } from "@/lib/formato";
import Numero, { leer } from "./Numero";

/** Lo que la inflación le hace a tu plata con los años. */
export default function Inflacion({
  inflacion,
  periodo,
}: {
  inflacion: number | null;
  periodo: string;
}) {
  const tasaPredeterminada = inflacion !== null
    ? inflacion.toFixed(2)
    : "3.00";

  const [monto, setMonto] = useState("100");
  const [anios, setAnios] = useState("5");
  const [modo, setModo] = useState<"auto" | "manual">("auto");
  const [tasaManual, setTasaManual] = useState("");

  const tasa = modo === "auto"
    ? tasaPredeterminada
    : tasaManual;

  const m = leer(monto, 0.01, 10_000_000);
  const a = leer(anios, 1, 50);
  const t = leer(tasa, -10, 100);

  const valido = m !== null && a !== null && t !== null;

  const coincideConBcrp =
  inflacion !== null &&
  t !== null &&
  t === Number(tasaPredeterminada);

  function restablecerTasa() {
    setModo("auto");
    setTasaManual("");
  }

  return (
    <div className="hoja @container grid overflow-hidden">
      <div className="grid min-w-0 @min-[48rem]:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
        <form
          className="grid min-w-0 content-start gap-4 border-b border-linea p-5 sm:p-7 @min-[48rem]:border-r @min-[48rem]:border-b-0"
          onSubmit={(e) => e.preventDefault()}
        >
          <Numero
            etiqueta="Monto"
            prefijo="S/"
            valor={monto}
            cambiar={setMonto}
            min={0.01}
            max={10_000_000}
          />

          <Numero
            etiqueta="Dentro de"
            sufijo="años"
            valor={anios}
            cambiar={setAnios}
            min={1}
            max={50}
          />

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-semibold">
              Origen de la tasa
            </legend>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-linea p-3 text-sm">
              <input
                type="radio"
                name="origen-tasa"
                checked={modo === "auto"}
                onChange={restablecerTasa}
                className="accent-acento"
              />
              {inflacion !== null
                ? "Automática (BCRP)"
                : "Referencial (3 %)"}
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-linea p-3 text-sm">
              <input
                type="radio"
                name="origen-tasa"
                checked={modo === "manual"}
                onChange={() => {
                  setTasaManual("");
                  setModo("manual");
                }}
                className="accent-acento"
              />
              Ingresar tasa manualmente
            </label>
          </fieldset>

          {modo === "auto" ? (
            <div>
              <p className="text-sm font-semibold">
                Inflación al año
              </p>

              <div className="mt-1 flex min-h-11 items-center justify-between rounded-xl border border-linea bg-superficie px-3">
                <span className="font-semibold tabular-nums">
                  {tasaPredeterminada}
                </span>
                <span className="text-sm text-apagado">%</span>
              </div>
            </div>
          ) : (
            <Numero
              etiqueta="Inflación al año"
              sufijo="%"
              valor={tasaManual}
              cambiar={setTasaManual}
              min={-10}
              max={100}
              error="Ingresa una tasa entre -10 % y 100 %."
            />
          )}

          <div aria-live="polite">
            {modo === "manual" ? (
              <div
                className={`grid gap-3 rounded-xl p-3 text-sm ${
                  t === null || coincideConBcrp
                    ? "border border-linea"
                    : "bg-acento-suave/60"
                }`}
              >
                {t === null ? (
                  <p className="text-apagado">
                    Ingresa una tasa válida para realizar la simulación.
                  </p>
                ) : coincideConBcrp ? (
                  <p className="font-semibold text-tinta">
                    La tasa ingresada coincide con la tasa oficial del BCRP.
                  </p>
                ) : (
                  <p className="font-semibold text-acento-texto">
                    Estás utilizando una tasa manual.
                  </p>
                )}

                <p className="text-apagado">
                  {inflacion !== null
                    ? `Tasa del BCRP: ${tasaPredeterminada} % (${periodo}).`
                    : "La tasa oficial no está disponible."}
                </p>

                <button
                  type="button"
                  onClick={restablecerTasa}
                  className="rounded-lg border border-linea px-3 py-2 font-semibold transition-colors hover:bg-superficie"
                >
                  {inflacion !== null
                    ? "Restablecer tasa del BCRP"
                    : "Restablecer tasa referencial"}
                </button>
              </div>
            ) : inflacion !== null ? (
              <div className="rounded-xl border border-linea p-3 text-sm">
                <p className="font-semibold text-tinta">
                  Tasa automática del BCRP
                </p>
                <p className="mt-1 text-apagado">
                  IPC de Lima Metropolitana, variación de 12 meses.
                </p>
                <p className="mt-1 text-apagado">
                  Periodo: {periodo}.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-acento-suave/60 p-3 text-sm">
                <p className="font-semibold text-acento-texto">
                  Tasa oficial no disponible
                </p>
                <p className="mt-1">
                  Se utiliza una tasa referencial del 3 % para
                  esta simulación.
                </p>
              </div>
            )}
          </div>
        </form>

        <div
          aria-live="polite"
          className="@container grid min-w-0 content-start gap-8 p-5 sm:p-7"
        >
          {!valido ? (
            <p className="text-apagado">
              Completa los datos.
            </p>
          ) : (
            <>
              <div className="min-w-0">
                <p className="etiqueta [overflow-wrap:anywhere]">
                  Si guardas {soles.format(m)} en casa
                </p>

                <p className="cifra mt-1 text-[clamp(1.5rem,7cqw,3rem)] leading-tight [overflow-wrap:anywhere]">
                  {soles.format(poderDeCompra(m, t, a))}
                </p>

                <p className="mt-1 text-apagado">
                  es lo que podrán comprar en {a} años,
                  en precios de hoy.
                </p>
              </div>

              <div className="min-w-0">
                <p className="etiqueta [overflow-wrap:anywhere]">
                  Algo que hoy cuesta {soles.format(m)}
                </p>

                <p className="cifra mt-1 text-[clamp(1.5rem,7cqw,3rem)] leading-tight text-gasto [overflow-wrap:anywhere]">
                  {soles.format(precioFuturo(m, t, a))}
                </p>

                <p className="mt-1 text-apagado">
                  costará eso dentro de {a} años.
                </p>
              </div>

              <p className="rounded-lg bg-acento-suave/60 p-4 text-sm">
                Para que tu ahorro no pierda valor, tiene que
                ganar al menos la inflación. Prueba la calculadora
                de ahorro con la tasa de tu banco.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}