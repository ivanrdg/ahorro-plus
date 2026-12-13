import { CircleAlert, CircleCheck } from "lucide-react";
import type { regla503020 } from "@/lib/finanzas";
import { soles } from "@/lib/formato";

/** Tu mes frente a la regla 50/30/20: barra, marca de referencia y estado con ícono. */
export default function Regla503020({ datos }: { datos: ReturnType<typeof regla503020> }) {
  if (datos.ingresos <= 0) {
    return <p className="text-apagado">Registra lo que entró este mes para comparar tus gastos con la regla.</p>;
  }
  return (
    <ul className="grid gap-4">
      {datos.filas.map((f) => (
        <li key={f.nombre} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex items-center gap-1.5 font-semibold">
              {f.bien ? (
                <CircleCheck aria-hidden className="size-4 text-ingreso" />
              ) : (
                <CircleAlert aria-hidden className="size-4 text-gasto" />
              )}
              {f.nombre}
            </span>
            <span className="text-apagado tabular-nums">
              <strong className={f.bien ? "text-tinta" : "text-gasto"}>{f.pct} %</strong> ({soles.format(f.valor)}), sugerido{" "}
              {f.nombre === "Ahorro" ? "al menos" : "hasta"} {f.meta} %
            </span>
          </div>
          <div className="relative h-2 rounded-full bg-fondo">
            <div className={`h-full rounded-full ${f.bien ? "bg-tinta" : "bg-gasto"}`} style={{ width: `${Math.min(f.pct, 100)}%` }} />
            <span aria-hidden className="absolute -top-1.5 h-5 w-0.5 rounded-full bg-acento" style={{ left: `${f.meta}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
