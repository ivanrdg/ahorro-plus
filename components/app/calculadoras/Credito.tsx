"use client";

import { useState } from "react";
import { simularCredito } from "@/lib/calculos";
import { porcentaje, soles } from "@/lib/formato";
import Numero, { leer } from "./Numero";

/** Simulador de préstamo: cuota, total a pagar y TCEA (lo que de verdad cuesta). */
export default function Credito({ tasaReferencia }: { tasaReferencia: number | null }) {
  const [monto, setMonto] = useState("5000");
  const [tea, setTea] = useState("45");
  const [meses, setMeses] = useState("12");
  const [seguro, setSeguro] = useState("0.08");
  const [comision, setComision] = useState("0");

  const datos = {
    monto: leer(monto, 1, 10_000_000),
    teaPct: leer(tea, 0, 500),
    meses: leer(meses, 1, 360),
    seguroMensualPct: leer(seguro, 0, 5),
    comisionMensual: leer(comision, 0, 10_000),
  };
  const valido = Object.values(datos).every((v) => v !== null);
  const r = valido
    ? simularCredito({ ...(datos as Record<keyof typeof datos, number>), meses: Math.round(datos.meses!) })
    : null;

  return (
    <div className="hoja @container grid overflow-hidden">
      <div className="grid min-w-0 @min-[48rem]:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
          <form className="grid min-w-0 content-start gap-4 border-b border-linea p-5 sm:p-7 @min-[48rem]:border-r @min-[48rem]:border-b-0" onSubmit={(e) => e.preventDefault()}>
            <Numero etiqueta="¿Cuánto te prestan?" prefijo="S/" valor={monto} cambiar={setMonto} min={1} max={10_000_000} />
            <Numero
              etiqueta="TEA (tasa efectiva anual)"
              sufijo="%"
              valor={tea}
              cambiar={setTea}
              max={500}
              ayuda="Está en la hoja resumen que te da el banco."
            />
            <Numero etiqueta="Plazo" sufijo="meses" valor={meses} cambiar={setMeses} min={1} max={360} />
            <Numero
              etiqueta="Seguro de desgravamen"
              sufijo="% al mes"
              valor={seguro}
              cambiar={setSeguro}
              max={5}
              ayuda="Se cobra sobre lo que aún debes. Si no aplica, pon 0."
            />
            <Numero etiqueta="Comisiones fijas" prefijo="S/" sufijo="al mes" valor={comision} cambiar={setComision} max={10_000} />
          </form>

          <div aria-live="polite" className="@container min-w-0 p-5 sm:p-7">
            {!r ? (
              <p className="text-apagado">Completa los datos para ver tu cuota.</p>
            ) : (
              <Resultado r={r} monto={datos.monto!} tea={datos.teaPct!} tasaReferencia={tasaReferencia} />
            )}
          </div>
        </div>
    </div>
  );
}

function Resultado({
  r,
  monto,
  tea,
  tasaReferencia,
}: {
  r: ReturnType<typeof simularCredito>;
  monto: number;
  tea: number;
  tasaReferencia: number | null;
}) {
  const partes = [
    { nombre: "Lo que te prestan", valor: monto, color: "bg-primario" },
    { nombre: "Intereses", valor: r.totalIntereses, color: "bg-acento" },
    { nombre: "Seguro y comisiones", valor: r.totalCostos, color: "bg-gasto" },
  ].filter((p) => p.valor > 0.005);

  return (
    <div className="grid min-w-0 gap-7">
      <div className="grid gap-6 @min-[32rem]:grid-cols-2">
        <div>
          <p className="etiqueta">Pagarás cada mes</p>
          <p className="cifra mt-1 text-[clamp(1.5rem,5.5cqw,3rem)] leading-tight [overflow-wrap:anywhere]">
            {soles.format(r.pagoPromedio)}
          </p>
          {r.totalCostos > 0 && <p className="mt-1 text-sm text-apagado">En promedio: la cuota baja un poco a medida que el seguro se reduce.</p>}
        </div>
        <div>
          <p className="etiqueta">TCEA, el costo real</p>
          <p className={`cifra mt-1 text-[clamp(1.5rem,5.5cqw,3rem)] leading-tight [overflow-wrap:anywhere] ${r.tcea > tea + 0.05 ? "text-gasto" : ""}`}>
            {porcentaje(r.tcea)}
          </p>
          <p className="mt-1 text-sm text-apagado">
            {r.tcea > tea + 0.05 ? `${porcentaje(r.tcea - tea)} más que la TEA por seguros y comisiones.` : "Igual a la TEA: no hay costos extra."}
          </p>
        </div>
      </div>

      <figure>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-bold">Devuelves {soles.format(r.totalPagado)} en total</span>
          <span className="text-sm text-apagado">por cada S/ 1 prestado pagas {soles.format(r.totalPagado / monto)}</span>
        </figcaption>
        <div className="mt-3 flex h-5 gap-0.5 overflow-hidden rounded-[4px]" aria-hidden>
          {partes.map((p) => (
            <span key={p.nombre} className={p.color} style={{ width: `${(p.valor / r.totalPagado) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {partes.map((p) => (
            <li key={p.nombre} className="flex items-center gap-2">
              <span aria-hidden className={`size-3 rounded-sm ${p.color}`} />
              {p.nombre}: <strong className="tabular-nums">{soles.format(p.valor)}</strong>
            </li>
          ))}
        </ul>
      </figure>

      {tasaReferencia !== null && (
        <p className="rounded-lg bg-acento-suave/60 p-4 text-sm">
          La tasa de referencia del BCRP hoy es {porcentaje(tasaReferencia)}. Los préstamos de consumo cuestan mucho más porque
          suman el riesgo y los costos del banco: compara siempre la TCEA entre varias entidades.
        </p>
      )}

      <details className="min-w-0">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">Ver cronograma de pagos</summary>
        <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-linea">
          <table className="w-full text-right text-sm tabular-nums">
            <caption className="sr-only">Cronograma de pagos mes a mes</caption>
            <thead className="sticky top-0 bg-superficie text-apagado">
              <tr>
                <th scope="col" className="px-3 py-2 text-left">Mes</th>
                <th scope="col" className="px-3 py-2">Debes</th>
                <th scope="col" className="px-3 py-2">Capital</th>
                <th scope="col" className="px-3 py-2">Interés</th>
                <th scope="col" className="px-3 py-2">Seguro y com.</th>
                <th scope="col" className="px-3 py-2">Pagas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {r.cronograma.map((c) => (
                <tr key={c.mes}>
                  <th scope="row" className="px-3 py-1.5 text-left font-normal">{c.mes}</th>
                  <td className="px-3 py-1.5">{soles.format(c.saldoInicial)}</td>
                  <td className="px-3 py-1.5">{soles.format(c.amortizacion)}</td>
                  <td className="px-3 py-1.5">{soles.format(c.interes)}</td>
                  <td className="px-3 py-1.5">{soles.format(c.seguro + c.comision)}</td>
                  <td className="px-3 py-1.5 font-semibold">{soles.format(c.pago)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
