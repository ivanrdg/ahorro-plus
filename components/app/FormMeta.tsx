"use client";

import { useAccion } from "@/hooks/useAccion";
import { hoyLima } from "@/lib/fechas";
import { aportarMeta, crearMeta } from "@/lib/servidor/acciones";
import Campo from "./Campo";

export function FormMeta({ sugerencia }: { sugerencia: string | null }) {
  const { errores, pendiente, formulario, onSubmit } = useAccion(crearMeta);
  return (
    <form ref={formulario} onSubmit={onSubmit} noValidate className="grid gap-4">
      <Campo etiqueta="¿Para qué ahorras?" error={errores.nombre}>
        {(p) => <input {...p} name="nombre" maxLength={40} autoComplete="off" placeholder="Ej.: Fondo de emergencia" className="campo" />}
      </Campo>
      <Campo etiqueta="¿Cuánto necesitas? (S/)" error={errores.objetivo} ayuda={sugerencia ?? undefined}>
        {(p) => <input {...p} name="objetivo" inputMode="decimal" placeholder="0.00" className="campo tabular-nums" />}
      </Campo>
      <Campo etiqueta="¿Para cuándo? (opcional)" error={errores.fechaLimite}>
        {(p) => <input {...p} type="date" name="fechaLimite" min={hoyLima()} className="campo" />}
      </Campo>
      <button type="submit" disabled={pendiente} className="boton">
        {pendiente ? "Creando…" : "Crear meta"}
      </button>
    </form>
  );
}

/** Aportar o retirar de una meta. El botón que se pulsa decide el sentido. */
export function FormAporte({ metaId, nombre }: { metaId: string; nombre: string }) {
  const { errores, pendiente, formulario, onSubmit } = useAccion(aportarMeta);
  const id = `aporte-${metaId}`;
  return (
    <form
      ref={formulario}
      onSubmit={(e) => {
        const boton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const sentido = e.currentTarget.elements.namedItem("sentido") as HTMLInputElement;
        sentido.value = boton?.value ?? "aportar";
        onSubmit(e);
      }}
      noValidate
      className="grid gap-2"
    >
      <input type="hidden" name="metaId" value={metaId} />
      <input type="hidden" name="sentido" defaultValue="aportar" />
      <label htmlFor={id} className="sr-only">
        Monto para {nombre}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          name="monto"
          inputMode="decimal"
          placeholder="S/ 0.00"
          aria-invalid={Boolean(errores.monto)}
          aria-describedby={errores.monto ? `${id}-error` : undefined}
          className="campo min-w-0 flex-1 tabular-nums"
        />
        <button type="submit" value="aportar" disabled={pendiente} className="boton px-4">
          Aportar
        </button>
        <button type="submit" value="retirar" disabled={pendiente} className="boton-secundario px-4">
          Retirar
        </button>
      </div>
      {errores.monto && (
        <p id={`${id}-error`} className="text-sm text-gasto">
          {errores.monto}
        </p>
      )}
    </form>
  );
}
