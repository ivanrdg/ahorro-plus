import { nombreCategoria } from "@/lib/categorias";
import { soles } from "@/lib/formato";

type Fila = { id: string; total: number; limite?: number };

/** Gasto por categoría: barras horizontales de un solo color, ordenadas de mayor a menor. */
export default function BarrasCategorias({ filas }: { filas: Fila[] }) {
  if (filas.length === 0) {
    return <p className="text-apagado">Cuando registres gastos, aquí verás en qué se va tu plata.</p>;
  }
  const maximo = Math.max(...filas.map((f) => Math.max(f.total, f.limite ?? 0)));
  return (
    <ul className="grid gap-3.5">
      {filas.map((f) => {
        const pasado = f.limite !== undefined && f.total > f.limite;
        return (
          <li key={f.id} className="grid grid-cols-[minmax(6.5rem,8.5rem)_1fr_auto] items-center gap-3">
            <span className="truncate text-sm font-medium">{nombreCategoria(f.id)}</span>
            <span className="relative h-2 rounded-full bg-fondo">
              <span
                className={`absolute inset-y-0 left-0 rounded-full ${pasado ? "bg-gasto" : "bg-tinta"}`}
                style={{ width: `${Math.max(1.5, (f.total / maximo) * 100)}%` }}
              />
              {f.limite !== undefined && (
                <span
                  className="absolute -inset-y-1.5 w-0.5 rounded-full bg-acento"
                  style={{ left: `${(f.limite / maximo) * 100}%` }}
                  title={`Presupuesto: ${soles.format(f.limite)}`}
                />
              )}
            </span>
            <span className="text-right text-sm font-semibold tabular-nums">
              {soles.format(f.total)}
              {f.limite !== undefined && (
                <span className="sr-only">
                  {" "}
                  de un presupuesto de {soles.format(f.limite)}
                  {pasado ? ", pasado" : ""}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
