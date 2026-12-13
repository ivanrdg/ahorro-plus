import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import BarrasCategorias from "@/components/app/BarrasCategorias";
import BotonRegistrar from "@/components/app/BotonRegistrar";
import Cabecera from "@/components/app/Cabecera";
import CurvaGasto from "@/components/app/CurvaGasto";
import ListaMovimientos from "@/components/app/ListaMovimientos";
import TarjetaCuenta from "@/components/app/TarjetaCuenta";
import Observaciones from "@/components/app/Observaciones";
import Regla503020 from "@/components/app/Regla503020";
import SelectorMes from "@/components/app/SelectorMes";
import { obtenerIndicadoresBcrp } from "@/lib/economia";
import { diasDelMes, esMesValido, hoyLima, mesDe, moverMes } from "@/lib/fechas";
import { estadoPresupuestos, gastoAcumulado, gastoPorCategoria, observaciones, regla503020, totalesMes } from "@/lib/finanzas";
import { soles } from "@/lib/formato";
import {
  cuentasConSaldo,
  listaMetas,
  listaPresupuestos,
  movimientosDelMes,
  ultimosMovimientos,
} from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Resumen" };

export default function Resumen({ searchParams }: PageProps<"/app">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function inflacionActual() {
  try {
    return (await obtenerIndicadoresBcrp()).inflacion12m?.valor ?? null;
  } catch {
    return null;
  }
}

async function Contenido({ searchParams }: Pick<PageProps<"/app">, "searchParams">) {
  const { mes: crudo } = await searchParams;
  const usuario = await usuarioActual();
  const hoy = hoyLima();
  const mesActual = mesDe(hoy);
  const mes = esMesValido(typeof crudo === "string" ? crudo : undefined) && crudo! <= mesActual ? (crudo as string) : mesActual;
  const dia = mes === mesActual ? Number(hoy.slice(8, 10)) : diasDelMes(mes);

  const [cuentas, movs, movsAntes, presupuestos, metas, ultimos, inflacion] = await Promise.all([
    cuentasConSaldo(usuario.id),
    movimientosDelMes(usuario.id, mes),
    movimientosDelMes(usuario.id, moverMes(mes, -1)),
    listaPresupuestos(usuario.id),
    listaMetas(usuario.id),
    ultimosMovimientos(usuario.id, 6),
    inflacionActual(),
  ]);

  const total = cuentas.reduce((s, c) => s + c.saldo, 0);
  const ahorroPositivo = cuentas.filter((c) => c.saldo > 0).reduce((s, c) => s + c.saldo, 0);
  const { ingresos, gastos, ahorro } = totalesMes(movs);
  const limites = new Map(presupuestos.map((p) => [p.categoria, p.limite]));
  const porCategoria = gastoPorCategoria(movs).map((g) => ({ ...g, limite: limites.get(g.id) }));
  const nombresCuentas = Object.fromEntries(cuentas.map((c) => [c.id, c.nombre]));
  const avisos = observaciones({
    mes,
    dia,
    movs,
    movsMesAnterior: movsAntes,
    presupuestos,
    inflacion12m: inflacion,
    ahorroTotal: ahorroPositivo,
  });
  const alertas = estadoPresupuestos(presupuestos, movs).filter((p) => p.estado !== "bien").length;

  const pasos = [
    { hecho: cuentas.length > 1, texto: "Agrega tus cuentas: banco, Yape o tarjeta.", href: "/app/cuentas" },
    { hecho: ultimos.length > 0, texto: "Registra tu primer ingreso o gasto.", registrar: true },
    { hecho: presupuestos.length > 0, texto: "Ponte un presupuesto para una categoría.", href: "/app/presupuestos" },
    { hecho: metas.length > 0, texto: "Crea una meta de ahorro.", href: "/app/metas" },
  ];
  const faltan = pasos.filter((p) => !p.hecho).length;

  const celda = "tarjeta p-5 sm:p-6";

  return (
    <>
      <Cabecera titulo="Resumen" antetitulo={`Hola, ${usuario.nombre}`}>
        <SelectorMes mes={mes} ruta="/app" />
      </Cabecera>

      <div className="app-contenedor grid gap-4 lg:gap-5">
        {faltan > 0 && (
          <section aria-labelledby="pasos" className="tarjeta grid gap-4 p-5 sm:p-6 md:grid-cols-[14rem_1fr]">
            <div>
              <h2 id="pasos" className="text-base font-semibold">
                Para empezar
              </h2>
              <p className="mt-1 text-sm text-apagado">
                Te faltan {faltan} de {pasos.length} pasos.
              </p>
            </div>
            <ol className="grid gap-2 sm:grid-cols-2">
              {pasos.map((p, i) => (
                <li key={p.texto} className={`flex items-start gap-3 ${p.hecho ? "text-apagado line-through" : ""}`}>
                  <span
                    className={`cifra grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm ${p.hecho ? "border-ingreso bg-ingreso text-fondo" : "border-tinta"}`}
                  >
                    {p.hecho ? <span aria-label="Hecho">✓</span> : i + 1}
                  </span>
                  {p.hecho || !p.href ? (
                    <span className="pt-0.5">{p.texto}</span>
                  ) : (
                    <Link href={p.href} className="enlace pt-0.5">
                      {p.texto}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-5">
          <section
            aria-labelledby="total"
            className="relative isolate overflow-hidden rounded-tarjeta bg-oscuro p-5 text-oscuro-texto sm:p-7"
          >
            <div aria-hidden className="absolute -top-16 -right-20 -z-10 size-36 rounded-full bg-acento sm:-top-20 sm:-right-16 sm:size-56" />
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 id="total" className="text-sm font-medium text-oscuro-texto/65">
                  Tienes en total
                </h2>
                <p className={`cifra mt-1 text-[clamp(2.4rem,5.5vw,3.4rem)] leading-none ${total < 0 ? "text-oscuro-acento" : ""}`}>
                  {soles.format(total)}
                </p>
                <p className="mt-4 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-medium">
                  {ahorro >= 0 ? `Te quedan ${soles.format(ahorro)} de este mes` : `Este mes gastaste ${soles.format(-ahorro)} más de lo que entró`}
                </p>
              </div>
              <Link
                href="/app/cuentas"
                className="relative rounded-full bg-oscuro px-3.5 py-1.5 text-sm font-semibold text-oscuro-texto ring-1 ring-white/15 hover:ring-white/40"
              >
                Administrar cuentas
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:mt-7 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] sm:gap-2.5">
              {cuentas.map((c) => (
                <li key={c.id}>
                  <TarjetaCuenta nombre={c.nombre} tipo={c.tipo} saldo={c.saldo} oscuro />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="mes" className={celda}>
            <h2 id="mes" className="etiqueta">
              Este mes
            </h2>
            <dl className="mt-2 divide-y divide-linea">
              {[
                ["Entró", ingresos, "text-ingreso"],
                ["Salió", gastos, "text-gasto"],
                ["Te queda", ahorro, ahorro < 0 ? "text-gasto" : "text-tinta"],
              ].map(([nombre, valor, color]) => (
                <div key={nombre as string} className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="font-medium text-apagado">{nombre}</dt>
                  <dd className={`cifra text-[clamp(1.4rem,2.6vw,1.75rem)] ${color}`}>{soles.format(valor as number)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <BotonRegistrar tipo="gasto">Gasto</BotonRegistrar>
              <BotonRegistrar tipo="ingreso" variante="secundario">
                Ingreso
              </BotonRegistrar>
            </div>
          </section>

          <section aria-labelledby="curva" className={celda}>
            <h2 id="curva" className="text-base font-semibold">
              Cómo va tu gasto
            </h2>
            <div className="mt-4">
              {gastos > 0 ? (
                <CurvaGasto puntos={gastoAcumulado(movs, mes, dia)} dias={diasDelMes(mes)} ingresos={ingresos} />
              ) : (
                <p className="text-apagado">Aún no hay gastos en este mes.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="dice" className={celda}>
            <h2 id="dice" className="text-base font-semibold">
              Lo que dice tu mes
            </h2>
            <div className="mt-4">
              <Observaciones lista={avisos} />
            </div>
          </section>

          <section aria-labelledby="categorias" className={celda}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="categorias" className="text-base font-semibold">
                En qué se fue
              </h2>
              <Link href="/app/presupuestos" className="enlace text-sm">
                {alertas > 0 ? `${alertas} presupuesto${alertas > 1 ? "s" : ""} en alerta` : "Presupuestos"}
              </Link>
            </div>
            <div className="mt-5">
              <BarrasCategorias filas={porCategoria} />
            </div>
            {porCategoria.some((f) => f.limite !== undefined) && (
              <p className="mt-4 flex items-center gap-2 text-sm text-apagado">
                <span aria-hidden className="inline-block h-3.5 w-0.5 rounded-full bg-acento" /> Tu presupuesto para esa categoría
              </p>
            )}
          </section>

          <section aria-labelledby="regla" className={celda}>
            <h2 id="regla" className="text-base font-semibold">
              Regla 50/30/20
            </h2>
            <p className="mt-1 text-sm text-apagado">Necesidades, gustos y ahorro frente a lo que entró.</p>
            <div className="mt-5">
              <Regla503020 datos={regla503020(movs)} />
            </div>
          </section>

          <section aria-labelledby="recientes" className={celda}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="recientes" className="text-base font-semibold">
                Últimos movimientos
              </h2>
              <Link href="/app/movimientos" className="enlace text-sm">
                Ver todos
              </Link>
            </div>
            <div className="mt-3">
              {ultimos.length > 0 ? (
                <ListaMovimientos movs={ultimos} cuentas={nombresCuentas} />
              ) : (
                <p className="text-apagado">Todavía no registraste nada. Empieza con lo que entró este mes.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="metas" className={celda}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="metas" className="text-base font-semibold">
                Metas
              </h2>
              <Link href="/app/metas" className="enlace text-sm">
                {metas.length > 0 ? "Ver metas" : "Crear una meta"}
              </Link>
            </div>
            {metas.length === 0 ? (
              <p className="mt-3 text-apagado">
                Un fondo de emergencia de tres meses de gastos es la primera meta que recomienda la SBS.
              </p>
            ) : (
              <ul className="mt-4 grid gap-4">
                {metas.slice(0, 4).map((m) => {
                  const pct = Math.min(100, Math.round((m.ahorrado / m.objetivo) * 100));
                  return (
                    <li key={m.id}>
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="font-semibold">{m.nombre}</span>
                        <span className="text-apagado tabular-nums">
                          {soles.format(m.ahorrado)} de {soles.format(m.objetivo)}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={m.nombre}
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-1.5 h-2 rounded-full bg-fondo"
                      >
                        <div className="h-full rounded-full bg-acento" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Cargando() {
  return (
    <>
      <Cabecera titulo="Resumen" antetitulo="Cargando tus datos…" />
      <div className="app-contenedor">
        <div className="grid h-[36rem] animate-pulse rounded-tarjeta bg-linea/50" aria-hidden />
      </div>
    </>
  );
}
