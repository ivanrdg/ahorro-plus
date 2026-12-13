"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Cuenta } from "@/lib/servidor/consultas";

export type TipoRegistro = "gasto" | "ingreso" | "transferencia";

type Registro = {
  /** Cuentas del usuario; llegan como promesa desde el layout y se leen con use(). */
  cuentas: Promise<Cuenta[]>;
  abierto: boolean;
  tipoInicial: TipoRegistro;
  abrir: (tipo?: TipoRegistro) => void;
  cerrar: () => void;
  avisos: { id: number; texto: string }[];
  avisar: (texto: string) => void;
};

const RegistroContext = createContext<Registro | null>(null);

/**
 * Estado compartido de la app privada: el registro rápido se abre desde la barra
 * lateral, la barra inferior o cualquier página, y los avisos se ven en un solo lugar.
 */
export function RegistroProvider({ cuentas, children }: { cuentas: Promise<Cuenta[]>; children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  const [tipoInicial, setTipoInicial] = useState<TipoRegistro>("gasto");
  const [avisos, setAvisos] = useState<{ id: number; texto: string }[]>([]);
  const siguiente = useRef(0);

  const abrir = useCallback((tipo: TipoRegistro = "gasto") => {
    setTipoInicial(tipo);
    setAbierto(true);
  }, []);
  const cerrar = useCallback(() => setAbierto(false), []);

  const avisar = useCallback((texto: string) => {
    const id = ++siguiente.current;
    setAvisos((a) => [...a.slice(-2), { id, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4000);
  }, []);

  const valor = useMemo(
    () => ({ cuentas, abierto, tipoInicial, abrir, cerrar, avisos, avisar }),
    [cuentas, abierto, tipoInicial, abrir, cerrar, avisos, avisar],
  );
  return <RegistroContext value={valor}>{children}</RegistroContext>;
}

export function useRegistro() {
  const ctx = useContext(RegistroContext);
  if (!ctx) throw new Error("useRegistro debe usarse dentro de <RegistroProvider>");
  return ctx;
}
