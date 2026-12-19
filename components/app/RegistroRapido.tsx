"use client";

import { Suspense, use, useActionState, useEffect, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { type TipoRegistro, useRegistro } from "@/context/RegistroContext";
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO, TIPOS_CUENTA } from "@/lib/categorias";
import { hoyLima } from "@/lib/fechas";
import { soles } from "@/lib/formato";
import { registrarMovimiento } from "@/lib/servidor/acciones";
import { INICIAL } from "@/lib/validacion";
import Campo from "./Campo";

const TIPOS: { id: TipoRegistro; texto: string }[] = [
  { id: "gasto", texto: "Gasto" },
  { id: "ingreso", texto: "Ingreso" },
  { id: "transferencia", texto: "Entre cuentas" },
];

/** Registro rápido: un diálogo que se abre desde cualquier parte de la app. */
export default function RegistroRapido() {
  const { abierto, cerrar, tipoInicial } = useRegistro();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      aria-labelledby="registro-titulo"
      className="hoja mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl bg-superficie p-0 text-tinta backdrop:bg-[#121212]/55 sm:my-auto sm:rounded-2xl"
    >
      {abierto && (
        <Suspense fallback={<p className="p-6 text-apagado">Cargando tus cuentas…</p>}>
          <Formulario key={tipoInicial} tipoInicial={tipoInicial} />
        </Suspense>
      )}
    </dialog>
  );
}

function Formulario({ tipoInicial }: { tipoInicial: TipoRegistro }) {
  const { cuentas: promesa, cerrar, avisar } = useRegistro();
  const cuentas = use(promesa);
  const [tipo, setTipo] = useState<TipoRegistro>(tipoInicial);
  const [moneda, setMoneda] = useState<"PEN" | "USD">("PEN");
  const [categoria, setCategoria] = useState("");
  const [estado, enviar, pendiente] = useActionState(registrarMovimiento, INICIAL);
  const [, iniciar] = useTransition();
  const errores = estado.errores ?? {};

  const categorias = tipo === "ingreso" ? CATEGORIAS_INGRESO : CATEGORIAS_GASTO;

  function alEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    iniciar(() => enviar(datos));
  }

  // Al guardar bien, se cierra y se avisa. (marca cambia en cada guardado exitoso.)
  const ultimaMarca = useRef(estado.marca);
  useEffect(() => {
    if (estado.ok && estado.marca !== ultimaMarca.current) {
      ultimaMarca.current = estado.marca;
      avisar(estado.mensaje);
      cerrar();
    }
  }, [estado, avisar, cerrar]);

  const textoBoton = { gasto: "Guardar gasto", ingreso: "Guardar ingreso", transferencia: "Guardar transferencia" }[tipo];

  return (
    <form onSubmit={alEnviar} noValidate className="grid gap-4 p-5 pb-0 sm:gap-5 sm:p-6 sm:pb-0">
      <div className="flex items-center justify-between">
        <h2 id="registro-titulo" className="titular text-xl font-extrabold">
          Registrar
        </h2>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar"
          className="grid size-11 cursor-pointer place-items-center rounded-lg text-apagado hover:text-tinta"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <fieldset className="grid grid-cols-3 rounded-lg bg-fondo p-1">
        <legend className="sr-only">Tipo de movimiento</legend>
        {TIPOS.map((t) => (
          <label
            key={t.id}
            className="flex min-h-10 cursor-pointer items-center justify-center rounded-lg text-sm font-bold text-apagado has-checked:bg-tinta has-checked:text-fondo has-focus-visible:outline-3 has-focus-visible:outline-acento"
          >
            <input
              type="radio"
              name="tipo"
              value={t.id}
              checked={tipo === t.id}
              onChange={() => {
                setTipo(t.id);
                setCategoria("");
              }}
              className="sr-only"
            />
            {t.texto}
          </label>
        ))}
      </fieldset>

      <div>
        <label htmlFor="registro-monto" className="text-sm font-semibold">
          Monto
        </label>
        <div className="mt-1 flex items-stretch overflow-hidden rounded-lg border border-linea bg-fondo focus-within:border-primario">
          <fieldset className="flex shrink-0 border-r border-linea">
            <legend className="sr-only">Moneda</legend>
            {(["PEN", "USD"] as const).map((m) => (
              <label
                key={m}
                className="flex cursor-pointer items-center px-3 font-bold text-apagado has-checked:bg-tinta has-checked:text-fondo has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-acento"
              >
                <input
                  type="radio"
                  name="moneda"
                  value={m}
                  checked={moneda === m}
                  onChange={() => setMoneda(m)}
                  className="sr-only"
                />
                <span aria-hidden>{m === "PEN" ? "S/" : "US$"}</span>
                <span className="sr-only">{m === "PEN" ? "Soles" : "Dólares"}</span>
              </label>
            ))}
          </fieldset>
          <input
            id="registro-monto"
            name="monto"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            autoFocus
            aria-invalid={Boolean(errores.monto)}
            aria-describedby={errores.monto ? "registro-monto-error" : moneda === "USD" ? "registro-monto-ayuda" : undefined}
            className="cifra min-h-16 w-full min-w-0 bg-transparent px-4 text-3xl outline-none placeholder:text-apagado/50"
          />
        </div>
        {errores.monto ? (
          <p id="registro-monto-error" className="mt-1 text-sm text-gasto">
            {errores.monto}
          </p>
        ) : (
          moneda === "USD" && (
            <p id="registro-monto-ayuda" className="mt-1 text-sm text-apagado">
              Se guarda en soles con el tipo de cambio de hoy (ExchangeRate-API).
            </p>
          )
        )}
      </div>

      {tipo !== "transferencia" && (
        <fieldset aria-describedby={errores.categoria ? "registro-cat-error" : undefined}>
          <legend className="text-sm font-semibold">Categoría</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {categorias.map((c) => (
              <label
                key={c.id}
                title={c.ejemplo}
                className="flex min-h-10 cursor-pointer items-center rounded-full border border-linea px-3.5 text-sm font-semibold transition-colors hover:border-tinta has-checked:border-tinta has-checked:bg-tinta has-checked:text-fondo has-focus-visible:outline-3 has-focus-visible:outline-acento"
              >
                <input
                  type="radio"
                  name="categoria"
                  value={c.id}
                  checked={categoria === c.id}
                  onChange={() => setCategoria(c.id)}
                  className="sr-only"
                />
                {c.nombre}
              </label>
            ))}
          </div>
          {errores.categoria && (
            <p id="registro-cat-error" className="mt-1 text-sm text-gasto">
              {errores.categoria}
            </p>
          )}
        </fieldset>
      )}

      {tipo === "transferencia" && cuentas.length < 2 && (
        <p className="rounded-lg bg-acento-suave px-4 py-3 text-sm">
          Para pasar dinero entre cuentas necesitas al menos dos. Créalas en{" "}
          <a href="/app/cuentas" className="font-semibold underline underline-offset-4">
            Cuentas
          </a>
          .
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta={tipo === "transferencia" ? "Sale de" : "Cuenta"} error={errores.cuentaId}>
          {(p) => (
            <select {...p} name="cuentaId" defaultValue={cuentas[0]?.id} className="campo">
              {cuentas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({soles.format(c.saldo)})
                </option>
              ))}
            </select>
          )}
        </Campo>
        {tipo === "transferencia" ? (
          <Campo etiqueta="Entra a" error={errores.cuentaDestinoId}>
            {(p) => (
              <select {...p} name="cuentaDestinoId" defaultValue={cuentas[1]?.id ?? ""} className="campo">
                <option value="" disabled>
                  Elige una cuenta
                </option>
                {cuentas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({TIPOS_CUENTA[c.tipo].nombre.toLowerCase()})
                  </option>
                ))}
              </select>
            )}
          </Campo>
        ) : (
          <Campo etiqueta="Fecha" error={errores.fecha}>
            {(p) => <input {...p} type="date" name="fecha" defaultValue={hoyLima()} max={hoyLima()} className="campo" />}
          </Campo>
        )}
      </div>

      {tipo === "transferencia" && (
        <Campo etiqueta="Fecha" error={errores.fecha}>
          {(p) => (
            <input
              {...p}
              type="date"
              name="fecha"
              defaultValue={hoyLima()}
              max={hoyLima()}
              className="campo"
            />
          )}
        </Campo>
      )}

      <Campo etiqueta="Descripción (opcional)" error={errores.descripcion}>
        {(p) => (
          <input
            {...p}
            name="descripcion"
            maxLength={60}
            autoComplete="off"
            placeholder={
              tipo === "gasto" ? "Ej.: menú del almuerzo" : tipo === "ingreso" ? "Ej.: sueldo de diciembre" : "Ej.: retiro del cajero"
            }
            className="campo"
          />
        )}
      </Campo>

      {!estado.ok && estado.mensaje && !estado.errores && (
        <p role="alert" className="rounded-lg bg-gasto/10 px-4 py-3 text-sm text-gasto">
          {estado.mensaje}
        </p>
      )}

      <div className="sticky bottom-0 -mx-5 flex gap-3 border-t border-linea bg-superficie px-5 py-4 sm:-mx-6 sm:px-6">
        <button type="button" onClick={cerrar} className="boton-secundario flex-1">
          Cancelar
        </button>
        <button type="submit" disabled={pendiente} className="boton flex-[2]">
          {pendiente ? "Guardando…" : textoBoton}
        </button>
      </div>
    </form>
  );
}
