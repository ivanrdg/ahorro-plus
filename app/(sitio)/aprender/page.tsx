import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import EncabezadoPagina from "@/components/EncabezadoPagina";
import EstadoLeccion from "@/components/EstadoLeccion";
import { lecciones } from "@/lib/datos/lecciones";

export const metadata: Metadata = { title: "Aprender" };

export default function Aprender() {
  return (
    <div className="contenedor">
      <EncabezadoPagina titulo="Aprender">
        <p>
          Seis lecciones cortas, en orden. Cada una termina con preguntas, y se marca como completada cuando las respondes
          todas.
        </p>
      </EncabezadoPagina>

      <ol className="divide-y divide-linea border-b border-linea">
        {lecciones.map((l) => (
          <li key={l.id}>
            <Link
              href={`/aprender/${l.id}`}
              className="group grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-2 py-7 sm:grid-cols-[5.5rem_1fr_auto] sm:items-baseline"
            >
              <span aria-hidden className="cifra text-4xl text-primario transition-colors group-hover:text-acento-texto sm:text-5xl">
                {l.orden}
              </span>
              <span>
                <span className="sr-only">Lección {l.orden}: </span>
                <span className="titular block text-[clamp(1.3rem,2.6vw,1.75rem)] font-extrabold underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-acento">
                  {l.titulo}
                </span>
                <span className="mt-2 block max-w-xl text-apagado">{l.resumen}</span>
              </span>
              <span className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-apagado sm:col-start-3 sm:flex-col sm:items-end">
                <span>
                  {l.minutos} minutos, {l.preguntas.length} preguntas
                </span>
                <Suspense>
                  <EstadoLeccion id={l.id} />
                </Suspense>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
