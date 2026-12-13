"use client";

import { useState, useTransition } from "react";
import ModalConfirmar from "@/components/ModalConfirmar";
import { useRegistro } from "@/context/RegistroContext";
import type { Resultado } from "@/lib/validacion";

/** Botón que pide confirmación y luego corre una Server Action (archivar, eliminar…). */
export default function BotonAccion({
  accion,
  texto,
  titulo,
  descripcion,
  confirmar,
  etiqueta,
  className = "",
  children,
}: {
  accion: () => Promise<Resultado>;
  texto?: string;
  titulo: string;
  descripcion: string;
  confirmar: string;
  etiqueta?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { avisar } = useRegistro();
  const [abierto, setAbierto] = useState(false);
  const [pendiente, iniciar] = useTransition();
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} aria-label={etiqueta} className={className}>
        {children ?? texto}
      </button>
      <ModalConfirmar
        abierto={abierto}
        titulo={titulo}
        descripcion={descripcion}
        textoConfirmar={pendiente ? "Un momento…" : confirmar}
        onConfirmar={() =>
          iniciar(async () => {
            const r = await accion();
            avisar(r.mensaje);
            setAbierto(false);
          })
        }
        onCerrar={() => setAbierto(false)}
      />
    </>
  );
}
