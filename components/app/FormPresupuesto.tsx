"use client";

import { useAccion } from "@/hooks/useAccion";
import { CATEGORIAS_GASTO } from "@/lib/categorias";
import { guardarPresupuesto } from "@/lib/servidor/acciones";
import Campo from "./Campo";

/** Crea o cambia el límite mensual de una categoría. */
export default function FormPresupuesto({ conLimite }: { conLimite: string[] }) {
  const { errores, pendiente, formulario, onSubmit } = useAccion(guardarPresupuesto);
  return (
    <form ref={formulario} onSubmit={onSubmit} noValidate className="grid gap-4">
      <Campo etiqueta="Categoría" error={errores.categoria}>
        {(p) => (
          <select {...p} name="categoria" defaultValue="" className="campo">
            <option value="" disabled>
              Elige una categoría
            </option>
            {CATEGORIAS_GASTO.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
                {conLimite.includes(c.id) ? " (cambiar límite)" : ""}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo etiqueta="Límite al mes (S/)" error={errores.limite}>
        {(p) => <input {...p} name="limite" inputMode="decimal" placeholder="0.00" className="campo tabular-nums" />}
      </Campo>
      <button type="submit" disabled={pendiente} className="boton">
        {pendiente ? "Guardando…" : "Guardar presupuesto"}
      </button>
    </form>
  );
}
