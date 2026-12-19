"use client";

import { useState } from "react";
import { useAccion } from "@/hooks/useAccion";
import { TIPOS_CUENTA, type TipoCuenta } from "@/lib/categorias";
import { crearCuenta } from "@/lib/servidor/acciones";
import Campo from "./Campo";

export default function FormCuenta() {
  const { errores, estado, pendiente, formulario, onSubmit } = useAccion(crearCuenta);
  const [tipo, setTipo] = useState<TipoCuenta>("banco");

  return (
    <form ref={formulario} onSubmit={onSubmit} noValidate className="grid gap-4">
      <fieldset>
        <legend className="text-sm font-semibold">Tipo</legend>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(TIPOS_CUENTA) as TipoCuenta[])
            .filter((t) => t !== "tarjeta")
            .map((t) => (
              <label
                key={t}
                className="flex min-h-14 cursor-pointer flex-col justify-center rounded-lg border border-linea px-3 py-2 has-checked:border-tinta has-checked:bg-tinta has-checked:text-fondo has-focus-visible:outline-3 has-focus-visible:outline-acento"
              >
                <input
                  type="radio"
                  name="tipo"
                  value={t}
                  checked={tipo === t}
                  onChange={() => setTipo(t)}
                  className="sr-only"
                />
                <span className="text-sm font-bold">
                  {TIPOS_CUENTA[t].nombre}
                </span>
                <span className="text-xs opacity-75">
                  {TIPOS_CUENTA[t].ejemplo}
                </span>
              </label>
            ))}
        </div>
      </fieldset>

      <Campo etiqueta="Nombre" error={errores.nombre}>
        {(p) => <input {...p} name="nombre" maxLength={40} autoComplete="off" placeholder="Ej.: BCP sueldo" className="campo" />}
      </Campo>
      {tipo === "tarjeta" && (
        <Campo
          etiqueta="Línea de crédito otorgada (S/)"
          error={errores.limiteCredito}
          ayuda="Es el límite de crédito que te otorgó el banco."
        >
          {(p) => (
            <input
              {...p}
              name="limiteCredito"
              inputMode="decimal"
              placeholder="0.00"
              className="campo tabular-nums"
            />
          )}
        </Campo>
      )}

      <Campo
        etiqueta={
          tipo === "tarjeta"
            ? "Deuda actual (S/)"
            : "¿Cuánto tiene hoy? (S/)"
        }
        error={errores.saldoInicial}
        ayuda={
          tipo === "tarjeta"
            ? "Si todavía no tienes consumos, deja este importe en cero."
            : "Desde aquí se suman y restan tus movimientos."
        }
      >
        {(p) => (
          <input
            {...p}
            key={tipo}
            name="saldoInicial"
            inputMode="decimal"
            placeholder="0.00"
            className="campo tabular-nums"
          />
        )}
      </Campo>

      {!estado.ok && estado.mensaje && !estado.errores && <p role="alert" className="text-sm text-gasto">{estado.mensaje}</p>}
      <button type="submit" disabled={pendiente} className="boton">
        {pendiente ? "Creando…" : "Crear cuenta"}
      </button>
    </form>
  );
}
