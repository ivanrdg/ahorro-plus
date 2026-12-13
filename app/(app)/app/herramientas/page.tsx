import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Convertidor from "@/components/Convertidor";
import Cabecera from "@/components/app/Cabecera";
import Ahorro from "@/components/app/calculadoras/Ahorro";
import Credito from "@/components/app/calculadoras/Credito";
import Inflacion from "@/components/app/calculadoras/Inflacion";
import { obtenerIndicadoresBcrp, obtenerTipoDeCambio } from "@/lib/economia";
import { periodoBcrp } from "@/lib/formato";

export const metadata: Metadata = { title: "Calculadoras" };

const PESTANAS = [
  { id: "credito", texto: "Préstamo y TCEA" },
  { id: "ahorro", texto: "Ahorro e intereses" },
  { id: "inflacion", texto: "Inflación" },
  { id: "cambio", texto: "Dólares y otras monedas" },
] as const;
type Pestana = (typeof PESTANAS)[number]["id"];

export default function Herramientas({ searchParams }: PageProps<"/app/herramientas">) {
  return (
    <>
      <Cabecera titulo="Calculadoras" />
      <div className="app-contenedor">
        <Suspense fallback={<div className="hoja h-96 animate-pulse" aria-hidden />}>
          <Contenido searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function bcrp() {
  try {
    return await obtenerIndicadoresBcrp();
  } catch {
    return null;
  }
}

async function Contenido({ searchParams }: Pick<PageProps<"/app/herramientas">, "searchParams">) {
  const { c } = await searchParams;
  const activa: Pestana = PESTANAS.some((p) => p.id === c) ? (c as Pestana) : "credito";

  return (
    <>
      <nav aria-label="Calculadoras" className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-1 border-b border-linea">
          {PESTANAS.map((p) => (
            <li key={p.id}>
              <Link
                href={p.id === "credito" ? "/app/herramientas" : `/app/herramientas?c=${p.id}`}
                aria-current={activa === p.id ? "page" : undefined}
                className="-mb-px flex min-h-12 items-center border-b-[3px] border-transparent px-4 font-semibold text-apagado hover:text-tinta aria-[current=page]:border-acento aria-[current=page]:text-tinta"
              >
                {p.texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Calculadora activa={activa} />
    </>
  );
}

async function Calculadora({ activa }: { activa: Pestana }) {
  if (activa === "cambio") {
    const tasas = await obtenerTipoDeCambio("USD").then(
      (r) => r.tasas,
      () => null,
    );
    if (!tasas) return <p className="hoja p-6 text-gasto">ExchangeRate-API no respondió. Intenta de nuevo en unos minutos.</p>;
    return <Convertidor tasas={tasas} />;
  }
  const datos = await bcrp();
  if (activa === "ahorro") return <Ahorro inflacion={datos?.inflacion12m?.valor ?? null} />;
  if (activa === "inflacion")
    return (
      <Inflacion
        inflacion={datos?.inflacion12m?.valor ?? null}
        periodo={datos?.inflacion12m ? periodoBcrp(datos.inflacion12m.periodo) : ""}
      />
    );
  return <Credito tasaReferencia={datos?.tasaReferencia?.valor ?? null} />;
}
