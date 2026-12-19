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
      <nav aria-label="Calculadoras" className="@container mb-6">
        <ul className="grid grid-cols-2 gap-2 @min-[44rem]:grid-cols-4 @min-[44rem]:gap-1">
          {PESTANAS.map((p) => (
            <li key={p.id} className="min-w-0">
              <Link
                href={p.id === "credito" ? "/app/herramientas" : `/app/herramientas?c=${p.id}`}
                aria-current={activa === p.id ? "page" : undefined}
                className="flex h-full min-h-12 items-center justify-center rounded-xl border border-linea px-3 py-3 text-center text-sm font-semibold leading-tight text-apagado transition-colors hover:text-tinta aria-[current=page]:border-acento aria-[current=page]:bg-acento-suave aria-[current=page]:text-acento-texto @min-[44rem]:rounded-none @min-[44rem]:border-0 @min-[44rem]:border-b-[3px] @min-[44rem]:border-linea @min-[44rem]:aria-[current=page]:border-acento @min-[44rem]:aria-[current=page]:bg-transparent @min-[44rem]:aria-[current=page]:text-tinta"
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
    const datos = await obtenerTipoDeCambio("USD").then(
      (r) => r,
      () => null,
    );

    if (!datos) {
      return (
        <p className="hoja p-6 text-gasto">
          ExchangeRate-API no respondió.
          Intenta de nuevo en unos minutos.
        </p>
      );
    }

    return (
      <Convertidor
        tasas={datos.tasas}
        actualizado={datos.actualizado}
      />
    );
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
