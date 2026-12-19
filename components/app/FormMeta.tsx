"use client";

import { useAccion } from "@/hooks/useAccion";
import { hoyLima } from "@/lib/fechas";
import { aportarMeta, crearMeta, conciliarMeta} from "@/lib/servidor/acciones";
import Campo from "./Campo";
import { useState } from "react";
import { soles } from "@/lib/formato";
import type { Cuenta, Meta } from "@/lib/servidor/consultas";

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

export function FormAporte({
  metaId,
  nombre,
  cuentas,
  reservas,
}: {
  metaId: string;
  nombre: string;
  cuentas: Cuenta[];
  reservas: Meta["reservasPorCuenta"];
}) {
  const { errores, pendiente, formulario, onSubmit } =
    useAccion(aportarMeta);

  const [cuentaId, setCuentaId] = useState("");

  const elegibles = cuentas.filter(
    (c) => c.tipo !== "tarjeta"
  );

  const cuenta = elegibles.find(
    (c) => c.id === cuentaId
  );

  const reservadoMeta =
    reservas.find((r) => r.cuentaId === cuentaId)?.monto ?? 0;

  const id = `aporte-${metaId}`;

  return (
    <form
      ref={formulario}
      onSubmit={(e) => {
        const boton = (e.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;

        const sentido = e.currentTarget.elements.namedItem(
          "sentido"
        ) as HTMLInputElement;

        sentido.value = boton?.value ?? "aportar";
        onSubmit(e);
      }}
      noValidate
      className="grid gap-4"
    >
      <input type="hidden" name="metaId" value={metaId} />

      <input
        type="hidden"
        name="sentido"
        defaultValue="aportar"
      />

      <Campo
        etiqueta="Cuenta de origen"
        error={errores.cuentaId}
      >
        {(p) => (
          <select
            {...p}
            name="cuentaId"
            value={cuentaId}
            onChange={(e) => setCuentaId(e.target.value)}
            disabled={pendiente}
            className="campo w-full min-w-0"
          >
            <option value="">Selecciona una cuenta</option>

            {elegibles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} — {soles.format(c.disponible)} libre
              </option>
            ))}
          </select>
        )}
      </Campo>

      {elegibles.length === 0 && (
        <p className="text-sm text-apagado">
          Necesitas una cuenta activa de dinero propio
          para realizar aportes.
        </p>
      )}

      {cuenta && (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-linea bg-fondo p-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs text-apagado">
              Saldo contable
            </p>
            <p className="break-words font-semibold tabular-nums">
              {soles.format(cuenta.saldo)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs text-apagado">
              Disponible
            </p>
            <p className="break-words font-semibold text-ingreso tabular-nums">
              {soles.format(cuenta.disponible)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs text-apagado">
              Reservado en todas las metas
            </p>
            <p className="break-words font-semibold tabular-nums">
              {soles.format(cuenta.reservado)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs text-apagado">
              Reservado para esta meta
            </p>
            <p className="break-words font-semibold text-acento-texto tabular-nums">
              {soles.format(reservadoMeta)}
            </p>
          </div>
        </div>
      )}

      <label htmlFor={id} className="text-sm font-medium">
        Monto para {nombre} (S/)
      </label>

      <input
        id={id}
        name="monto"
        inputMode="decimal"
        placeholder="0.00"
        disabled={pendiente}
        aria-invalid={Boolean(errores.monto)}
        aria-describedby={
          errores.monto ? `${id}-error` : undefined
        }
        className="campo w-full min-w-0 tabular-nums"
      />

      {errores.monto && (
        <p id={`${id}-error`} className="text-sm text-gasto">
          {errores.monto}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="submit"
          value="aportar"
          disabled={
            pendiente || !cuenta || cuenta.disponible <= 0
          }
          className="boton min-w-0"
        >
          {pendiente ? "Procesando…" : "Aportar"}
        </button>

        <button
          type="submit"
          value="retirar"
          disabled={
            pendiente || !cuenta || reservadoMeta <= 0
          }
          className="boton-secundario min-w-0"
        >
          Retirar
        </button>
      </div>

      <p className="text-xs leading-relaxed text-apagado">
        Aportar reserva dinero de tu cuenta. Retirar
        libera ese dinero en la misma cuenta.
        Ninguna de estas operaciones modifica tu
        saldo contable.
      </p>
    </form>
  );
}


export function FormConciliarMeta({
  metaId,
  monto,
  cuentas,
}: {
  metaId: string;
  monto: number;
  cuentas: Cuenta[];
}) {
  const { errores, pendiente, formulario, onSubmit } =
    useAccion(conciliarMeta);

  const [cuentaId, setCuentaId] = useState("");
  const [confirmado, setConfirmado] = useState(false);

  const elegibles = cuentas.filter(
    (c) => c.tipo !== "tarjeta"
  );

  const cuenta = elegibles.find(
    (c) => c.id === cuentaId
  );

  const suficiente =
    cuenta !== undefined &&
    Math.round(cuenta.disponible * 100) >=
      Math.round(monto * 100) &&
    monto > 0;

  return (
    <form
      ref={formulario}
      onSubmit={(e) => {
        if (!confirmado || !suficiente || pendiente) {
          e.preventDefault();
          return;
        }

        onSubmit(e);
      }}
      noValidate
      className="mt-4 grid gap-3"
    >
      <input
        type="hidden"
        name="metaId"
        value={metaId}
      />

      <Campo
        etiqueta="¿En qué cuenta se encuentra este dinero?"
        error={errores.cuentaId}
      >
        {(p) => (
          <select
            {...p}
            name="cuentaId"
            value={cuentaId}
            onChange={(e) => {
              setCuentaId(e.target.value);
              setConfirmado(false);
            }}
            disabled={pendiente}
            className="campo w-full min-w-0"
          >
            <option value="">
              Selecciona una cuenta
            </option>

            {elegibles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} — {soles.format(c.disponible)} libre
              </option>
            ))}
          </select>
        )}
      </Campo>

      {cuenta && (
        <div className="grid gap-3 rounded-lg border border-linea bg-fondo p-3">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>Saldo contable</span>
            <strong className="tabular-nums">
              {soles.format(cuenta.saldo)}
            </strong>
          </div>

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>Disponible actual</span>
            <strong className="tabular-nums">
              {soles.format(cuenta.disponible)}
            </strong>
          </div>

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>Importe por conciliar</span>
            <strong className="tabular-nums">
              {soles.format(monto)}
            </strong>
          </div>

          {suficiente ? (
            <>
              <div className="flex flex-wrap justify-between gap-2 border-t border-linea pt-3 text-sm">
                <span>Nuevo disponible</span>
                <strong className="text-ingreso tabular-nums">
                  {soles.format(
                    cuenta.disponible - monto
                  )}
                </strong>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span>Total reservado en la cuenta</span>
                <strong className="tabular-nums">
                  {soles.format(
                    cuenta.reservado + monto
                  )}
                </strong>
              </div>
            </>
          ) : (
            <p className="text-sm font-medium text-gasto">
              La cuenta no tiene fondos suficientes
              para conciliar este importe.
            </p>
          )}
        </div>
      )}

      {suficiente && (
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={confirmado}
            disabled={pendiente}
            onChange={(e) =>
              setConfirmado(e.target.checked)
            }
            className="mt-1 size-4 shrink-0"
          />

          <span>
            Confirmo que este dinero se encuentra
            en la cuenta seleccionada.
          </span>
        </label>
      )}

      <button
        type="submit"
        disabled={
          pendiente ||
          !suficiente ||
          !confirmado
        }
        className="boton w-full"
      >
        {pendiente
          ? "Conciliando…"
          : "Confirmar conciliación"}
      </button>

      <p className="text-xs leading-relaxed text-apagado">
        Se conservarán los aportes originales.
        Esta operación no genera ingresos,
        gastos ni nuevos aportes.
      </p>
    </form>
  );
}
