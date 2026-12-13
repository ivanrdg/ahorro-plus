import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { hoyLima, mesDe, moverMes, nombreDelMes } from "@/lib/fechas";

/** Cambia de mes con ?mes=AAAA-MM. No deja pasar del mes actual. */
export default function SelectorMes({ mes, ruta, extra = {} }: { mes: string; ruta: string; extra?: Record<string, string> }) {
  const actual = mesDe(hoyLima());
  const url = (m: string) => {
    const p = new URLSearchParams({ ...extra, ...(m === actual ? {} : { mes: m }) });
    const q = p.toString();
    return q ? `${ruta}?${q}` : ruta;
  };
  const anterior = moverMes(mes, -1);
  const siguiente = moverMes(mes, 1);
  const boton = "grid size-11 place-items-center rounded-lg border border-linea bg-superficie transition-colors hover:border-tinta";

  return (
    <nav aria-label="Mes" className="flex items-center gap-2">
      <Link href={url(anterior)} className={boton} aria-label={`Ver ${nombreDelMes(anterior)}`}>
        <ChevronLeft aria-hidden className="size-5" />
      </Link>
      <p aria-live="polite" className="min-w-[10.5rem] text-center font-semibold first-letter:uppercase">
        {nombreDelMes(mes)}
      </p>
      {mes < actual ? (
        <Link href={url(siguiente)} className={boton} aria-label={`Ver ${nombreDelMes(siguiente)}`}>
          <ChevronRight aria-hidden className="size-5" />
        </Link>
      ) : (
        <span aria-hidden className={`${boton} opacity-35 hover:border-linea`}>
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  );
}
