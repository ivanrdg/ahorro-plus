"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

type Tema = "claro" | "oscuro";
const TemaContext = createContext<{ tema: Tema; alternar: () => void } | null>(null);

export const CLAVE_TEMA = "ahorroplus:tema";

/** Script que corre antes de pintar, para evitar el destello del tema equivocado. */
export const scriptTema = `try{var t=localStorage.getItem("${CLAVE_TEMA}");if(t==="oscuro"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

const oyentes = new Set<() => void>();
const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
  };
};
const temaActual = (): Tema => (document.documentElement.classList.contains("dark") ? "oscuro" : "claro");
const temaServidor = (): Tema => "claro";

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const tema = useSyncExternalStore(suscribir, temaActual, temaServidor);

  const alternar = useCallback(() => {
    const nuevo: Tema = temaActual() === "oscuro" ? "claro" : "oscuro";
    document.documentElement.classList.toggle("dark", nuevo === "oscuro");
    try {
      localStorage.setItem(CLAVE_TEMA, nuevo);
    } catch {}
    oyentes.forEach((avisar) => avisar());
  }, []);

  return <TemaContext value={{ tema, alternar }}>{children}</TemaContext>;
}

export function useTema() {
  const ctx = useContext(TemaContext);
  if (!ctx) throw new Error("useTema debe usarse dentro de <TemaProvider>");
  return ctx;
}
