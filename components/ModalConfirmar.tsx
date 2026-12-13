"use client";

import { useEffect, useId, useRef } from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  textoConfirmar: string;
  onConfirmar: () => void;
  onCerrar: () => void;
};

/** Ventana de confirmación accesible: <dialog> nativo, foco en "Cancelar" y cierre con Esc. */
export default function ModalConfirmar({ abierto, titulo, descripcion, textoConfirmar, onConfirmar, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) {
      dialogo.showModal();
      cancelar.current?.focus();
    } else if (!abierto && dialogo.open) {
      dialogo.close();
    }
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      className="m-auto w-[min(92vw,28rem)] rounded-tarjeta border border-linea bg-superficie p-6 text-tinta backdrop:bg-[#121212]/55"
    >
      <h2 id={`${id}-t`} className="text-xl font-semibold">
        {titulo}
      </h2>
      <p id={`${id}-d`} className="mt-2 text-apagado">
        {descripcion}
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button ref={cancelar} type="button" onClick={onCerrar} className="boton-secundario">
          Cancelar
        </button>
        <button type="button" onClick={onConfirmar} className="boton bg-gasto text-white hover:bg-gasto hover:brightness-110">
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
