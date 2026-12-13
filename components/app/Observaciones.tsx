import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { Observacion } from "@/lib/finanzas";

const ESTILO = {
  alerta: { Icono: CircleAlert, color: "text-gasto", etiqueta: "Atención" },
  bien: { Icono: CircleCheck, color: "text-ingreso", etiqueta: "Bien" },
  dato: { Icono: Info, color: "text-primario", etiqueta: "Dato" },
};

/** «Lo que dice tu mes»: frases calculadas a partir de tus movimientos. */
export default function Observaciones({ lista }: { lista: Observacion[] }) {
  return (
    <ul className="grid gap-4">
      {lista.map((o) => {
        const { Icono, color, etiqueta } = ESTILO[o.tono];
        return (
          <li key={o.texto} className="grid grid-cols-[1.25rem_1fr] gap-3">
            <Icono aria-label={etiqueta} className={`mt-1 size-5 ${color}`} />
            <p className="leading-snug">{o.texto}</p>
          </li>
        );
      })}
    </ul>
  );
}
