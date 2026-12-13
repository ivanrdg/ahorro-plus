import type { Metadata } from "next";
import { Suspense } from "react";
import { CircleAlert, CircleCheck, Trash2, TriangleAlert } from "lucide-react";
import BotonAccion from "@/components/app/BotonAccion";
import Cabecera from "@/components/app/Cabecera";
import { CargandoPresupuestos } from "@/components/app/Esqueletos";
import FormPresupuesto from "@/components/app/FormPresupuesto";
import { categoria } from "@/lib/categorias";
import { diasDelMes, hoyLima, mesDe, moverMes, nombreDelMes } from "@/lib/fechas";
import { estadoPresupuestos, gastoPorCategoria } from "@/lib/finanzas";
import { soles } from "@/lib/formato";
import { eliminarPresupuesto } from "@/lib/servidor/acciones";
import { listaPresupuestos, movimientosDelMes } from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Presupuestos" };

const ESTADOS = {
  bien: { Icono: CircleCheck, texto: "Vas bien", color: "text-ingreso", barra: "bg-primario" },
  cerca: { Icono: TriangleAlert, texto: "Cerca del límite", color: "text-acento-texto", barra: "bg-acento" },
  pasado: { Icono: CircleAlert, texto: "Te pasaste", color: "text-gasto", barra: "bg-gasto" },
};

export default function Presupuestos() {
  return (
    <Suspense fallback={<CargandoPresupuestos />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const usuario = await usuarioActual();
  const hoy = hoyLima();
  const mes = mesDe(hoy);
  const quedan = diasDelMes(mes) - Number(hoy.slice(8, 10)) + 1;
  const [presupuestos, movs, movsAntes] = await Promise.all([
    listaPresupuestos(usuario.id),
    movimientosDelMes(usuario.id, mes),
    movimientosDelMes(usuario.id, moverMes(mes, -1)),
  ]);
  const estados = estadoPresupuestos(presupuestos, movs);
  const antes = new Map(gastoPorCategoria(movsAntes).map((g) => [g.id, g.total]));
  const limiteTotal = estados.reduce((s, e) => s + e.limite, 0);
  const gastadoTotal = estados.reduce((s, e) => s + e.gastado, 0);

  return (
    <>
      <Cabecera titulo="Presupuestos" antetitulo={`${nombreDelMes(mes)}, quedan ${quedan} días`} />
      <div className="app-contenedor grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section aria-labelledby="lista" className="hoja">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-linea p-5 sm:p-7">
            <div>
              <h2 id="lista" className="etiqueta">
                Gastado en categorías con presupuesto
              </h2>
              <p className="cifra mt-1 text-4xl">
                {soles.format(gastadoTotal)} <span className="text-xl text-apagado">de {soles.format(limiteTotal)}</span>
              </p>
            </div>
          </div>
          {estados.length === 0 ? (
            <p className="p-5 text-apagado sm:p-7">
              Aún no tienes presupuestos. Empieza por la categoría donde más se te va la plata: la app te avisa al llegar al 80 %.
            </p>
          ) : (
            <ul className="divide-y divide-linea">
              {estados.map((e) => {
                const { Icono, texto, color, barra } = ESTADOS[e.estado];
                const nombre = categoria(e.categoria)?.nombre ?? e.categoria;
                const resta = e.limite - e.gastado;
                return (
                  <li key={e.categoria} className="grid gap-3 p-5 sm:px-7">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <h3 className="text-base font-semibold">{nombre}</h3>
                      <p className={`flex items-center gap-1.5 text-sm font-semibold ${color}`}>
                        <Icono aria-hidden className="size-4" /> {texto}
                      </p>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${nombre}: ${e.pct} % usado`}
                      aria-valuenow={Math.min(e.pct, 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="relative h-2 rounded-full bg-fondo"
                    >
                      <div className={`h-full rounded-full ${barra}`} style={{ width: `${Math.min(e.pct, 100)}%` }} />
                      <span aria-hidden className="absolute -top-1.5 h-5 w-0.5 rounded-full bg-acento" style={{ left: "80%" }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-apagado">
                      <p className="tabular-nums">
                        <strong className="text-tinta">{soles.format(e.gastado)}</strong> de {soles.format(e.limite)} ({e.pct} %)
                        {resta > 0 && quedan > 0 ? `. Puedes gastar ${soles.format(resta / quedan)} al día.` : "."}
                      </p>
                      <div className="flex items-center gap-3">
                        <span>El mes pasado: {soles.format(antes.get(e.categoria) ?? 0)}</span>
                        <BotonAccion
                          accion={eliminarPresupuesto.bind(null, e.categoria)}
                          titulo={`¿Quitar el presupuesto de ${nombre}?`}
                          descripcion="Tus gastos no cambian; solo dejas de ver el límite y las alertas."
                          confirmar="Quitar"
                          etiqueta={`Quitar presupuesto de ${nombre}`}
                          className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-gasto/10 hover:text-gasto"
                        >
                          <Trash2 aria-hidden className="size-4" />
                        </BotonAccion>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="nuevo" className="hoja p-5 sm:p-6">
          <h2 id="nuevo" className="text-base font-semibold">
            Ponte un límite
          </h2>
          <p className="mt-1 text-sm text-apagado">Se reinicia cada mes. La línea en la barra marca el 80 %.</p>
          <div className="mt-5">
            <FormPresupuesto conLimite={presupuestos.map((p) => p.categoria)} />
          </div>
        </section>
      </div>
    </>
  );
}
