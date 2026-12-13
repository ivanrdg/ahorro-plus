import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { CheckCircle2, Circle, Trophy, Users } from "lucide-react";
import Cabecera from "@/components/app/Cabecera";
import { CargandoLecciones } from "@/components/app/Esqueletos";
import { resultadosReto, retos } from "@/db/schema";
import { lecciones } from "@/lib/datos/lecciones";
import { diaCortoDe } from "@/lib/fechas";
import { leccionesCompletadas } from "@/lib/servidor/consultas";
import { db, usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Lecciones" };

const URL_LIVE = (process.env.LIVE_ORIGIN ?? "http://localhost:5173").replace(/\/$/, "");

export default function Lecciones() {
  return (
    <Suspense fallback={<CargandoLecciones total={lecciones.length} />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const usuario = await usuarioActual();
  const [hechas, ganadores] = await Promise.all([
    leccionesCompletadas(usuario.id),
    db()
      .select({ id: resultadosReto.id, apodo: resultadosReto.apodo, leccionId: retos.leccionId, jugadoEn: retos.jugadoEn })
      .from(resultadosReto)
      .innerJoin(retos, eq(retos.id, resultadosReto.retoId))
      .where(eq(resultadosReto.puesto, 1))
      .orderBy(desc(retos.jugadoEn))
      .limit(5),
  ]);
  const avance = Math.round((hechas.length / lecciones.length) * 100);
  const siguiente = lecciones.find((l) => !hechas.includes(l.id));

  return (
    <>
      <Cabecera titulo="Lecciones" antetitulo={`${hechas.length} de ${lecciones.length} completadas`}>
        {siguiente && (
          <Link href={`/aprender/${siguiente.id}`} className="boton">
            Seguir con «{siguiente.titulo}»
          </Link>
        )}
      </Cabecera>
      <div className="app-contenedor grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-labelledby="ruta" className="hoja">
          <div className="border-b border-linea p-5 sm:p-7">
            <h2 id="ruta" className="etiqueta">
              Tu avance
            </h2>
            <p className="cifra mt-1 text-5xl">{avance} %</p>
            <div
              role="progressbar"
              aria-label="Lecciones completadas"
              aria-valuenow={avance}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-2 rounded-full bg-fondo"
            >
              <div className="h-full rounded-full bg-acento" style={{ width: `${avance}%` }} />
            </div>
          </div>
          <ol className="divide-y divide-linea">
            {lecciones.map((l) => {
              const hecha = hechas.includes(l.id);
              return (
                <li key={l.id}>
                  <Link href={`/aprender/${l.id}`} className="group grid grid-cols-[1.5rem_1fr_auto] items-center gap-4 p-5 sm:px-7">
                    {hecha ? (
                      <CheckCircle2 aria-label="Completada" className="size-6 text-ingreso" />
                    ) : (
                      <Circle aria-label="Pendiente" className="size-6 text-apagado" />
                    )}
                    <span>
                      <span className="block font-bold underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-acento">
                        {l.orden}. {l.titulo}
                      </span>
                      <span className="block text-sm text-apagado">{l.resumen}</span>
                    </span>
                    <span className="text-sm text-apagado">{l.minutos} min</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="live" className="hoja overflow-hidden">
          <div className="bg-oscuro p-5 text-oscuro-texto sm:p-6">
            <Users aria-hidden className="size-7 text-oscuro-acento" />
            <h2 id="live" className="mt-3 text-base font-semibold">
              Reta a tus amigos
            </h2>
            <p className="mt-1 text-sm text-oscuro-texto/80">
              En Ahorro+ Live juegan las preguntas de una lección en vivo, desde sus celulares, con ranking.
            </p>
            <a href={`${URL_LIVE}/sala/nueva`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-oscuro-acento px-4 font-bold text-[#121212]">
              Crear una sala
            </a>
          </div>
          <div className="p-5 sm:p-6">
            <h3 className="font-bold">Últimos ganadores</h3>
            {ganadores.length === 0 ? (
              <p className="mt-2 text-sm text-apagado">Todavía no se jugó ningún reto.</p>
            ) : (
              <ul className="mt-2 divide-y divide-linea text-sm">
                {ganadores.map((g) => (
                  <li key={g.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-2 font-semibold">
                      <Trophy aria-hidden className="size-4 text-acento-texto" /> {g.apodo}
                    </span>
                    <span className="text-right text-apagado">
                      {lecciones.find((l) => l.id === g.leccionId)?.titulo}, {diaCortoDe(g.jugadoEn.toISOString().slice(0, 10))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
