"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { Pregunta } from "@/lib/datos/lecciones";
import { completarLeccion } from "@/lib/servidor/acciones";

export default function Quiz({ leccionId, preguntas }: { leccionId: string; preguntas: Pregunta[] }) {
  const [guardado, setGuardado] = useState<boolean | null>(null);
  const [, iniciar] = useTransition();
  const [indice, setIndice] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const tituloId = useId();

  const pregunta = preguntas[indice];
  const respondida = elegida !== null;
  const acerto = elegida === pregunta.correcta;

  function elegir(opcion: number) {
    if (respondida) return;
    setElegida(opcion);
    if (opcion === pregunta.correcta) setAciertos((a) => a + 1);
  }

  function siguiente() {
    if (indice + 1 < preguntas.length) {
      setIndice(indice + 1);
      setElegida(null);
    } else {
      setTerminado(true);
      iniciar(async () => {
        try {
          setGuardado((await completarLeccion(leccionId)).guardado);
        } catch {
          setGuardado(false);
        }
      });
    }
  }

  function reiniciar() {
    setIndice(0);
    setElegida(null);
    setAciertos(0);
    setTerminado(false);
  }

  if (terminado) {
    return (
      <section aria-live="polite" className="tarjeta p-6 sm:p-8">
        <CheckCircle2 aria-hidden className="size-10 text-ingreso" />
        <h2 className="titular mt-4 text-2xl font-extrabold">Lección completada</h2>
        <p className="mt-2 text-apagado">
          Acertaste {aciertos} de {preguntas.length} a la primera.
        </p>
        {guardado === true && <p className="mt-2 font-semibold text-ingreso">Guardada en tu cuenta.</p>}
        {guardado === false && (
          <p className="mt-2">
            <Link href="/registro" className="enlace">
              Crea tu cuenta
            </Link>{" "}
            para guardar tu avance en las lecciones.
          </p>
        )}
        <button type="button" onClick={reiniciar} className="boton-secundario mt-6">
          <RotateCcw aria-hidden className="size-4" /> Repasar
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby={tituloId} className="tarjeta p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4 text-sm text-apagado">
        <span>
          Pregunta {indice + 1} de {preguntas.length}
        </span>
        <span aria-hidden className="h-2 w-32 overflow-hidden rounded-full bg-linea">
          <span
            className="block h-full rounded-full bg-acento transition-[width]"
            style={{ width: `${((indice + (respondida ? 1 : 0)) / preguntas.length) * 100}%` }}
          />
        </span>
      </div>

      <h2 id={tituloId} className="mt-5 text-xl font-bold sm:text-2xl">
        {pregunta.enunciado}
      </h2>

      <ul className="mt-6 grid gap-3">
        {pregunta.opciones.map((opcion, i) => {
          const esCorrecta = respondida && i === pregunta.correcta;
          const esError = respondida && i === elegida && !acerto;
          return (
            <li key={opcion}>
              <button
                type="button"
                onClick={() => elegir(i)}
                disabled={respondida}
                aria-pressed={elegida === i}
                className={`flex min-h-12 w-full items-center justify-between gap-3 cursor-pointer rounded-lg border-2 px-4 py-3 text-left transition-colors disabled:cursor-default ${
                  esCorrecta
                    ? "border-ingreso bg-ingreso/10"
                    : esError
                      ? "border-gasto bg-gasto/10"
                      : "border-linea hover:border-tinta"
                }`}
              >
                {opcion}
                {esCorrecta && <CheckCircle2 aria-label="Respuesta correcta" className="size-5 shrink-0 text-ingreso" />}
                {esError && <XCircle aria-label="Tu respuesta" className="size-5 shrink-0 text-gasto" />}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        {respondida && (
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p>
              <strong className={acerto ? "text-ingreso" : "text-gasto"}>{acerto ? "¡Bien!" : "No exactamente."}</strong>{" "}
              {pregunta.explicacion}
            </p>
            <button type="button" onClick={siguiente} className="boton shrink-0">
              {indice + 1 < preguntas.length ? "Siguiente pregunta" : "Terminar lección"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
