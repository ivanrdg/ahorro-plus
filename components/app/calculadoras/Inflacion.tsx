"use client";

import { useState } from "react";
import { poderDeCompra, precioFuturo } from "@/lib/calculos";
import { soles } from "@/lib/formato";
import Numero, { leer } from "./Numero";

/** Lo que la inflación le hace a tu plata con los años. */
export default function Inflacion({ inflacion, periodo }: { inflacion: number | null; periodo: string }) {
  const [monto, setMonto] = useState("100");
  const [anios, setAnios] = useState("5");
  const [tasa, setTasa] = useState(inflacion !== null ? String(inflacion) : "3");

  const m = leer(monto, 0.01, 10_000_000);
  const a = leer(anios, 1, 50);
  const t = leer(tasa, -10, 100);
  const valido = m !== null && a !== null && t !== null;

  return (
    <div className="hoja grid overflow-hidden lg:grid-cols-[22rem_minmax(0,1fr)]">
      <form className="grid content-start gap-4 border-b border-linea p-5 sm:p-7 lg:border-r lg:border-b-0" onSubmit={(e) => e.preventDefault()}>
        <Numero etiqueta="Monto" prefijo="S/" valor={monto} cambiar={setMonto} min={0.01} max={10_000_000} />
        <Numero etiqueta="Dentro de" sufijo="años" valor={anios} cambiar={setAnios} min={1} max={50} />
        <Numero
          etiqueta="Inflación al año"
          sufijo="%"
          valor={tasa}
          cambiar={setTasa}
          min={-10}
          max={100}
          ayuda={inflacion !== null ? `La última del BCRP es ${inflacion} % (${periodo}). La meta es de 1 % a 3 %.` : undefined}
        />
      </form>
      <div aria-live="polite" className="grid content-start gap-8 p-5 sm:p-7">
        {!valido ? (
          <p className="text-apagado">Completa los datos.</p>
        ) : (
          <>
            <div>
              <p className="etiqueta">Si guardas {soles.format(m)} en casa</p>
              <p className="cifra mt-1 text-5xl">{soles.format(poderDeCompra(m, t, a))}</p>
              <p className="mt-1 text-apagado">es lo que podrán comprar en {a} años, en precios de hoy.</p>
            </div>
            <div>
              <p className="etiqueta">Algo que hoy cuesta {soles.format(m)}</p>
              <p className="cifra mt-1 text-5xl text-gasto">{soles.format(precioFuturo(m, t, a))}</p>
              <p className="mt-1 text-apagado">costará eso dentro de {a} años.</p>
            </div>
            <p className="rounded-lg bg-acento-suave/60 p-4 text-sm">
              Para que tu ahorro no pierda valor, tiene que ganar al menos la inflación. Prueba la calculadora de ahorro con la tasa
              de tu banco.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
