import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Download, Search } from "lucide-react";
import BotonRegistrar from "@/components/app/BotonRegistrar";
import Cabecera from "@/components/app/Cabecera";
import { CargandoMovimientos } from "@/components/app/Esqueletos";
import ListaMovimientos from "@/components/app/ListaMovimientos";
import SelectorMes from "@/components/app/SelectorMes";
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "@/lib/categorias";
import { esMesValido, hoyLima, mesDe } from "@/lib/fechas";
import { totalesMes } from "@/lib/finanzas";
import { soles } from "@/lib/formato";
import { buscarMovimientos, cuentasConSaldo } from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Movimientos" };

type Params = Record<string, string | string[] | undefined>;
const valor = (p: Params, k: string) => (typeof p[k] === "string" ? (p[k] as string) : "");

export default function Movimientos({ searchParams }: PageProps<"/app/movimientos">) {
  return (
    <Suspense fallback={<CargandoMovimientos />}>
      <Contenido searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/app/movimientos">, "searchParams">) {
  const p = await searchParams;
  const usuario = await usuarioActual();
  const actual = mesDe(hoyLima());
  const mes = esMesValido(valor(p, "mes")) && valor(p, "mes") <= actual ? valor(p, "mes") : actual;
  const filtros = { cuenta: valor(p, "cuenta"), categoria: valor(p, "categoria"), tipo: valor(p, "tipo"), q: valor(p, "q").slice(0, 40) };

  const [cuentas, movs] = await Promise.all([
    cuentasConSaldo(usuario.id),
    buscarMovimientos(usuario.id, { mes, ...filtros }),
  ]);
  const { ingresos, gastos } = totalesMes(movs);
  const nombres = Object.fromEntries(cuentas.map((c) => [c.id, c.nombre]));
  const activos = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v));
  const hayFiltros = Object.keys(activos).length > 0;
  const exportar = `/app/movimientos/exportar?${new URLSearchParams({ mes, ...activos })}`;

  return (
    <>
      <Cabecera titulo="Movimientos">
        <SelectorMes mes={mes} ruta="/app/movimientos" extra={activos} />
      </Cabecera>

      <div className="app-contenedor grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
        <aside className="grid gap-6 lg:sticky lg:top-6">
          <Form action="/app/movimientos" className="hoja grid gap-4 p-5" aria-label="Filtrar movimientos">
            {mes !== actual && <input type="hidden" name="mes" value={mes} />}
            <div>
              <label htmlFor="f-q" className="text-sm font-semibold">
                Buscar
              </label>
              <div className="relative mt-1">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-apagado" />
                <input id="f-q" name="q" defaultValue={filtros.q} placeholder="Ej.: menú" className="campo pl-10" />
              </div>
            </div>
            <div>
              <label htmlFor="f-tipo" className="text-sm font-semibold">
                Tipo
              </label>
              <select id="f-tipo" name="tipo" defaultValue={filtros.tipo} className="campo mt-1">
                <option value="">Todos</option>
                <option value="gasto">Gastos</option>
                <option value="ingreso">Ingresos</option>
                <option value="transferencia">Entre cuentas</option>
              </select>
            </div>
            <div>
              <label htmlFor="f-cat" className="text-sm font-semibold">
                Categoría
              </label>
              <select id="f-cat" name="categoria" defaultValue={filtros.categoria} className="campo mt-1">
                <option value="">Todas</option>
                <optgroup label="Gastos">
                  {CATEGORIAS_GASTO.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Ingresos">
                  {CATEGORIAS_INGRESO.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label htmlFor="f-cuenta" className="text-sm font-semibold">
                Cuenta
              </label>
              <select id="f-cuenta" name="cuenta" defaultValue={filtros.cuenta} className="campo mt-1">
                <option value="">Todas</option>
                {cuentas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="boton flex-1">
                Filtrar
              </button>
              {hayFiltros && (
                <Link href={mes === actual ? "/app/movimientos" : `/app/movimientos?mes=${mes}`} className="boton-secundario">
                  Quitar
                </Link>
              )}
            </div>
          </Form>
          <a href={exportar} download className="boton-secundario">
            <Download aria-hidden className="size-5" /> Descargar CSV
          </a>
        </aside>

        <section aria-labelledby="lista" className="hoja">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linea p-5 sm:px-7">
            <div>
              <h2 id="lista" className="text-base font-semibold">
                {movs.length} movimiento{movs.length === 1 ? "" : "s"}
                {hayFiltros ? " con estos filtros" : ""}
              </h2>
              <p className="text-sm text-apagado tabular-nums">
                Entró <strong className="text-ingreso">{soles.format(ingresos)}</strong>, salió{" "}
                <strong className="text-gasto">{soles.format(gastos)}</strong>
              </p>
            </div>
            <BotonRegistrar>Registrar</BotonRegistrar>
          </div>
          <div className="p-5 sm:px-7">
            {movs.length > 0 ? (
              <ListaMovimientos movs={movs} cuentas={nombres} editable />
            ) : (
              <p className="text-apagado">
                {hayFiltros ? "Ningún movimiento coincide con estos filtros." : "No hay movimientos en este mes."}
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
