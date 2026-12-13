import { connection } from "next/server";
import ContadorSoles from "@/components/ContadorSoles";
import { obtenerIndicadoresBcrp } from "@/lib/economia";
import { periodoBcrp, porcentaje, soles } from "@/lib/formato";

const ANIOS = 10;

/**
 * Lo que valen S/ 100 guardados en casa año a año si la inflación se mantiene
 * como la última medición del BCRP. Eje desde cero: la caída es la real.
 */
export async function PoderDeCompra() {
  await connection();
  let inflacion: number | null = null;
  let periodo = "";
  try {
    const datos = await obtenerIndicadoresBcrp();
    inflacion = datos.inflacion12m?.valor ?? null;
    periodo = datos.inflacion12m?.periodo ?? "";
  } catch {
    inflacion = null;
  }

  if (inflacion === null) {
    return <Tarjeta pie="No pudimos consultar la inflación del BCRP en este momento. Vuelve a cargar la página en unos minutos." />;
  }

  const valores = Array.from({ length: ANIOS + 1 }, (_, n) => 100 / (1 + inflacion / 100) ** n);
  return (
    <Tarjeta
      valores={valores}
      pie={`Con la inflación de ${porcentaje(inflacion)} en 12 meses (BCRP, ${periodoBcrp(periodo)}) repetida cada año. Es una proyección simple: la inflación real cambia mes a mes.`}
    />
  );
}

export function PoderDeCompraCargando() {
  return <Tarjeta pie="Consultando la inflación del BCRP…" />;
}

function Tarjeta({ valores, pie }: { valores?: number[]; pie: string }) {
  const final = valores?.at(-1);
  return (
    <figure className="tarjeta p-6 sm:p-8">
      <p className="etiqueta">S/ 100 guardados en casa, dentro de {ANIOS} años</p>
      <p className="cifra mt-1 text-[clamp(2.6rem,6vw,3.6rem)] leading-none" aria-live="off">
        {final ? (
          <>
            <span aria-hidden>
              <ContadorSoles hasta={final} />
            </span>
            <span className="sr-only">{soles.format(final)}</span>
          </>
        ) : (
          "S/ 100.00"
        )}
      </p>
      {final && <p className="mt-2 text-sm font-medium text-acento-texto">Compran {soles.format(100 - final)} menos que hoy.</p>}

      <ol aria-label="Valor de S/ 100 cada año" className="mt-8 flex h-44 items-end gap-1.5 sm:gap-2">
        {(valores ?? Array.from({ length: ANIOS + 1 }, () => 100)).map((v, n) => {
          const ultimo = n === ANIOS;
          return (
            <li key={n} className="flex h-full flex-1 flex-col justify-end" title={`Año ${n}: ${soles.format(v)}`}>
              <span className="sr-only">
                {n === 0 ? "Hoy" : `Año ${n}`}: {soles.format(v)}
              </span>
              <span
                aria-hidden
                className={`crecer block rounded-t-md ${ultimo ? "bg-acento" : n === 0 ? "bg-tinta" : "bg-tinta/15"} ${valores ? "" : "animate-pulse"}`}
                style={{ height: `${v}%`, animationDelay: `${400 + n * 70}ms` }}
              />
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-apagado">
        <span>Hoy</span>
        <span>5 años</span>
        <span>{ANIOS} años</span>
      </div>
      <figcaption className="mt-5 text-sm text-apagado">{pie}</figcaption>
    </figure>
  );
}
