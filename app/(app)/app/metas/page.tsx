import type { Metadata } from "next";
import { Suspense } from "react";
import { Flag, Trash2 } from "lucide-react";
import BotonAccion from "@/components/app/BotonAccion";
import Cabecera from "@/components/app/Cabecera";
import { CargandoMetas } from "@/components/app/Esqueletos";
import { FormAporte, FormMeta } from "@/components/app/FormMeta";
import { diaCortoDe, hoyLima, mesDe, moverMes } from "@/lib/fechas";
import { totalesMes } from "@/lib/finanzas";
import { soles } from "@/lib/formato";
import { eliminarMeta } from "@/lib/servidor/acciones";
import { listaMetas, type Meta, movimientosDelMes } from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Metas" };

export default function Metas() {
  return (
    <Suspense fallback={<CargandoMetas />}>
      <Contenido />
    </Suspense>
  );
}

function mesesHasta(fecha: string, hoy: string) {
  const [a1, m1] = hoy.split("-").map(Number);
  const [a2, m2] = fecha.split("-").map(Number);
  return Math.max(1, (a2 - a1) * 12 + (m2 - m1));
}

/** Cuánto separar al mes para llegar a tiempo, o un ritmo de referencia si no hay fecha. */
function plan(m: Meta, hoy: string) {
  const falta = m.objetivo - m.ahorrado;
  if (falta <= 0) return "¡Meta cumplida! Puedes subir el objetivo o crear otra.";
  if (m.fechaLimite) {
    const meses = mesesHasta(m.fechaLimite, hoy);
    return `Te faltan ${soles.format(falta)}. Para llegar al ${diaCortoDe(m.fechaLimite)} de ${m.fechaLimite.slice(0, 4)}, separa ${soles.format(falta / meses)} al mes durante ${meses} ${meses === 1 ? "mes" : "meses"}.`;
  }
  return `Te faltan ${soles.format(falta)}. Separando ${soles.format(Math.ceil(falta / 6))} al mes llegas en 6 meses.`;
}

async function Contenido() {
  const usuario = await usuarioActual();
  const hoy = hoyLima();
  const [metas, movsAntes] = await Promise.all([
    listaMetas(usuario.id),
    movimientosDelMes(usuario.id, moverMes(mesDe(hoy), -1)),
  ]);
  const gastoMesPasado = totalesMes(movsAntes).gastos;
  const sugerencia =
    gastoMesPasado > 0
      ? `Para un fondo de emergencia, la SBS sugiere de 3 a 6 meses de gastos: con lo del mes pasado serían ${soles.format(gastoMesPasado * 3)}.`
      : "Un fondo de emergencia suele ser de 3 a 6 meses de tus gastos.";
  const total = metas.reduce((s, m) => s + m.ahorrado, 0);

  return (
    <>
      <Cabecera titulo="Metas" antetitulo={metas.length > 0 ? `Llevas ${soles.format(total)} separados` : undefined} />
      <div className="app-contenedor grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid gap-6">
          {metas.length === 0 && (
            <section className="hoja p-5 sm:p-7">
              <Flag aria-hidden className="size-8 text-acento-texto" />
              <h2 className="mt-3 text-base font-semibold">Ponle nombre a lo que quieres lograr</h2>
              <p className="mt-1 max-w-prose text-apagado">
                Una meta con monto y fecha es más fácil de cumplir: Ahorro+ te dice cuánto separar cada mes y te muestra el avance.
              </p>
            </section>
          )}
          {metas.map((m) => {
            const pct = Math.min(100, Math.round((m.ahorrado / m.objetivo) * 100));
            return (
              <section key={m.id} aria-labelledby={`meta-${m.id}`} className="hoja">
                <div className="grid gap-5 p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 id={`meta-${m.id}`} className="titular text-xl font-extrabold">
                        {m.nombre}
                      </h2>
                      {m.fechaLimite && <p className="text-sm text-apagado">Para el {diaCortoDe(m.fechaLimite)} de {m.fechaLimite.slice(0, 4)}</p>}
                    </div>
                    <BotonAccion
                      accion={eliminarMeta.bind(null, m.id)}
                      titulo={`¿Eliminar «${m.nombre}»?`}
                      descripcion="Se borran la meta y su historial de aportes. No se puede deshacer."
                      confirmar="Eliminar"
                      etiqueta={`Eliminar meta ${m.nombre}`}
                      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-apagado hover:bg-gasto/10 hover:text-gasto"
                    >
                      <Trash2 aria-hidden className="size-5" />
                    </BotonAccion>
                  </div>
                  <div>
                    <p className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="cifra text-4xl">{soles.format(m.ahorrado)}</span>
                      <span className="text-apagado tabular-nums">
                        de {soles.format(m.objetivo)} ({pct} %)
                      </span>
                    </p>
                    <div
                      role="progressbar"
                      aria-label={`Avance de ${m.nombre}`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="mt-3 h-2.5 overflow-hidden rounded-full bg-fondo"
                    >
                      <div className="h-full rounded-full bg-acento" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-3 text-apagado">{plan(m, hoy)}</p>
                  </div>
                  <FormAporte metaId={m.id} nombre={m.nombre} />
                </div>
                {m.aportes.length > 0 && (
                  <details className="border-t border-linea px-5 py-3 sm:px-7">
                    <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
                      Historial ({m.aportes.length})
                    </summary>
                    <ul className="pb-2 text-sm">
                      {m.aportes.slice(0, 12).map((a) => (
                        <li key={a.id} className="flex justify-between border-t border-dashed border-linea py-2 tabular-nums">
                          <span className="text-apagado">{diaCortoDe(a.fecha)}</span>
                          <span className={a.monto < 0 ? "text-gasto" : "text-ingreso"}>
                            {a.monto < 0 ? "−" : "+"} {soles.format(Math.abs(a.monto))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </section>
            );
          })}
        </div>
        <section aria-labelledby="nueva" className="hoja p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 id="nueva" className="text-base font-semibold">
            Nueva meta
          </h2>
          <div className="mt-5">
            <FormMeta sugerencia={sugerencia} />
          </div>
        </section>
      </div>
    </>
  );
}
