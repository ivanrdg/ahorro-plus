"use client";

import { useState } from "react";
import { poderDeCompra, proyectarAhorro } from "@/lib/calculos";
import { porcentaje, soles } from "@/lib/formato";
import Numero, { leer } from "./Numero";

/** Ahorro con interés compuesto, y cuánto vale ese ahorro descontando la inflación. */
export default function Ahorro({ inflacion }: { inflacion: number | null }) {
  const [inicial, setInicial] = useState("1000");
  const [aporte, setAporte] = useState("200");
  const [tea, setTea] = useState("5");
  const [anios, setAnios] = useState("5");

  const d = {
    inicial: leer(inicial, 0, 10_000_000),
    aporte: leer(aporte, 0, 1_000_000),
    tea: leer(tea, 0, 100),
    anios: leer(anios, 1, 40),
  };
  const valido = Object.values(d).every((v) => v !== null);
  const r = valido
    ? proyectarAhorro({ inicial: d.inicial!, aporteMensual: d.aporte!, teaPct: d.tea!, anios: Math.round(d.anios!) })
    : null;
  const maximo = r ? Math.max(...r.porAnio.map((a) => a.total), 1) : 1;

  return (
    <div className="hoja @container grid overflow-hidden">
    <div className="grid min-w-0 @min-[48rem]:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)]">
        <form className="grid min-w-0 content-start gap-4 border-b border-linea p-5 sm:p-7 @min-[48rem]:border-r @min-[48rem]:border-b-0" onSubmit={(e) => e.preventDefault()}>
          <Numero etiqueta="Con cuánto empiezas" prefijo="S/" valor={inicial} cambiar={setInicial} max={10_000_000} />
          <Numero etiqueta="Cuánto separas al mes" prefijo="S/" valor={aporte} cambiar={setAporte} max={1_000_000} />
          <Numero
            etiqueta="TEA de tu cuenta o depósito"
            sufijo="%"
            valor={tea}
            cambiar={setTea}
            max={100}
            ayuda="Una cuenta de ahorros suele pagar poco; un depósito a plazo, algo más."
          />
          <Numero etiqueta="Durante" sufijo="años" valor={anios} cambiar={setAnios} min={1} max={40} />
        </form>

        <div aria-live="polite" className="@container min-w-0 p-5 sm:p-7">
          {!r ? (
            <p className="text-apagado">Completa los datos para ver la proyección.</p>
          ) : (
            <div className="grid gap-7">
              <div className="grid gap-6 @min-[32rem]:grid-cols-2">
                <div>
                  <p className="etiqueta">Tendrás</p>
                  <p className="cifra mt-1 text-[clamp(1.5rem,5.5cqw,3rem)] leading-tight [overflow-wrap:anywhere]">
                    {soles.format(r.total)}
                  </p>
                  <p className="mt-1 text-sm text-apagado">
                    Pusiste {soles.format(r.aportado)} y los intereses suman {soles.format(r.intereses)}.
                  </p>
                </div>
                {inflacion !== null && (
                  <div>
                    <p className="etiqueta">En soles de hoy</p>
                    <p className="cifra mt-1 text-[clamp(1.5rem,5.5cqw,3rem)] leading-tight text-acento-texto [overflow-wrap:anywhere]">
                      {soles.format(poderDeCompra(r.total, inflacion, Math.round(d.anios!)))}
                    </p>
                    <p className="mt-1 text-sm text-apagado">
                      Si la inflación sigue en {porcentaje(inflacion)} al año (BCRP){d.tea! < inflacion ? ", tu tasa no le gana." : "."}
                    </p>
                  </div>
                )}
              </div>

              <figure>
                <figcaption className="font-bold">Año a año</figcaption>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <span aria-hidden className="size-3 rounded-sm bg-primario" /> Lo que pusiste
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden className="size-3 rounded-sm bg-acento" /> Intereses
                  </li>
                </ul>
                <ol
                  className={`mt-4 flex h-48 items-end gap-0.5 sm:gap-1.5 ${
                    r.porAnio.length === 1 ? "justify-center" : ""
                  }`}
                  aria-label="Total al final de cada año"
                >
                  {r.porAnio.map((a) => (
                    <li
                      key={a.anio}
                      className={`group relative flex h-full min-w-0 flex-1 flex-col justify-end ${
                        r.porAnio.length === 1 ? "max-w-24" : ""
                      }`}
                      title={`Año ${a.anio}: ${soles.format(a.total)}`}
                    >
                      <span className="sr-only">
                        Año {a.anio}: {soles.format(a.total)}, de los cuales {soles.format(a.intereses)} son intereses.
                      </span>
                      <span aria-hidden className="block rounded-t-[4px] bg-acento" style={{ height: `${(a.intereses / maximo) * 100}%` }} />
                      <span aria-hidden className="mt-0.5 block bg-primario" style={{ height: `${(a.aportado / maximo) * 100}%` }} />
                    </li>
                  ))}
                </ol>
                <div
                  aria-hidden
                  className={`mt-1.5 flex text-xs text-apagado ${
                    r.porAnio.length === 1 ? "justify-center" : "justify-between"
                  }`}
                >
                  <span>Año 1</span>

                  {r.porAnio.length > 1 && (
                    <span>Año {r.porAnio.length}</span>
                  )}
                </div>
              </figure>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
