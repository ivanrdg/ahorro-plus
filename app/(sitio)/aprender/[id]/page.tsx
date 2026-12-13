import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb, Users } from "lucide-react";
import Quiz from "@/components/Quiz";
import { lecciones, obtenerLeccion } from "@/lib/datos/lecciones";

export function generateStaticParams() {
  return lecciones.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/aprender/[id]">): Promise<Metadata> {
  const { id } = await params;
  const leccion = obtenerLeccion(id);
  return { title: leccion?.titulo ?? "Lección" };
}

const URL_LIVE = (process.env.LIVE_ORIGIN ?? "http://localhost:5173").replace(/\/$/, "");

export default async function LeccionPage({ params }: PageProps<"/aprender/[id]">) {
  const { id } = await params;
  const leccion = obtenerLeccion(id);
  if (!leccion) notFound();

  const siguiente = lecciones.find((l) => l.orden === leccion.orden + 1);

  return (
    <article className="contenedor max-w-3xl pt-8">
      <Link href="/aprender" className="inline-flex min-h-11 items-center gap-2 font-semibold text-apagado hover:text-tinta">
        <ArrowLeft aria-hidden className="size-4" /> Todas las lecciones
      </Link>

      <p className="mt-10 font-semibold text-acento-texto">
        Lección {leccion.orden} de {lecciones.length}, {leccion.minutos} minutos
      </p>
      <h1 className="mt-3 text-[clamp(2.2rem,5.5vw,3.4rem)] font-extrabold">{leccion.titulo}</h1>

      <aside className="mt-10 grid grid-cols-[auto_1fr] gap-4 rounded-tarjeta bg-acento-suave p-6">
        <Lightbulb aria-hidden className="mt-1 size-6 text-acento-texto" />
        <p className="text-xl leading-snug font-semibold">{leccion.ideaClave}</p>
      </aside>

      {leccion.secciones.map((s) => (
        <section key={s.titulo} className="mt-10">
          <h2 className="titular text-2xl font-extrabold">{s.titulo}</h2>
          {s.parrafos.map((p) => (
            <p key={p.slice(0, 40)} className="mt-4 text-[1.1rem] leading-[1.7]">
              {p}
            </p>
          ))}
        </section>
      ))}

      <section className="mt-12 border-l-4 border-primario pl-6">
        <h2 className="text-xl font-bold">{leccion.ejemplo.titulo}</h2>
        <p className="mt-2 text-[1.1rem] leading-[1.7] text-apagado">{leccion.ejemplo.texto}</p>
      </section>

      <div className="mt-14">
        <Quiz leccionId={leccion.id} preguntas={leccion.preguntas} />
      </div>

      <section className="mt-10 grid gap-4 rounded-tarjeta bg-tinta p-6 text-fondo sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Users aria-hidden className="size-5 text-acento" /> Juega esta lección con tus amigos
          </h2>
          <p className="mt-1 text-fondo/80">
            Crea una sala en Ahorro+ Live: las mismas preguntas, en vivo y con ranking.
          </p>
        </div>
        <a
          href={`${URL_LIVE}/sala/nueva?leccion=${leccion.id}`}
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-acento px-5 font-bold text-[#121212] hover:brightness-110"
        >
          Retar a mis amigos
        </a>
      </section>

      <footer className="mt-10 flex flex-col gap-6 border-t border-linea pt-6 sm:flex-row sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-apagado">Fuentes</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {leccion.fuentes.map((f) => (
              <li key={f.url}>
                <a href={f.url} className="underline decoration-linea underline-offset-4 hover:decoration-acento">
                  {f.nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {siguiente && (
          <Link href={`/aprender/${siguiente.id}`} className="boton-secundario self-start">
            Siguiente: {siguiente.titulo}
          </Link>
        )}
      </footer>
    </article>
  );
}
