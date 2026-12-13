"use client";

import { Plus } from "lucide-react";
import { type TipoRegistro, useRegistro } from "@/context/RegistroContext";

/** Abre el registro rápido desde dentro de una página. */
export default function BotonRegistrar({
  tipo = "gasto",
  children,
  variante = "principal",
}: {
  tipo?: TipoRegistro;
  children: React.ReactNode;
  variante?: "principal" | "secundario";
}) {
  const { abrir } = useRegistro();
  return (
    <button type="button" onClick={() => abrir(tipo)} className={variante === "principal" ? "boton" : "boton-secundario"}>
      <Plus aria-hidden className="size-5" /> {children}
    </button>
  );
}
