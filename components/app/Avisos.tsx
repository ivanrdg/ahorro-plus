"use client";

import { CircleCheck } from "lucide-react";
import { useRegistro } from "@/context/RegistroContext";

/** Confirmaciones breves («Gasto registrado.»), anunciadas a lectores de pantalla. */
export default function Avisos() {
  const { avisos } = useRegistro();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:left-64"
    >
      {avisos.map((a) => (
        <p
          key={a.id}
          className="aviso flex items-center gap-2 rounded-lg bg-tinta px-4 py-3 font-semibold text-fondo shadow-lg"
        >
          <CircleCheck aria-hidden className="size-5 text-acento" /> {a.texto}
        </p>
      ))}
    </div>
  );
}
