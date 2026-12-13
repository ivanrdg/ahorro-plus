"use client";

import { useEffect, useState } from "react";
import { soles } from "@/lib/formato";

/**
 * Cuenta de S/ 100 hacia abajo hasta el valor real. Es la única animación
 * automática del sitio; con «reducir movimiento» muestra el valor final.
 */
export default function ContadorSoles({ hasta, retrasoMs = 700, duracionMs = 1600 }: { hasta: number; retrasoMs?: number; duracionMs?: number }) {
  const [valor, setValor] = useState(100);

  useEffect(() => {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cuadro = 0;
    let inicio = 0;
    const paso = (ahora: number) => {
      if (!inicio) inicio = ahora;
      const t = sinMovimiento ? 1 : Math.min(1, Math.max(0, (ahora - inicio - retrasoMs) / duracionMs));
      const suave = 1 - (1 - t) ** 3;
      setValor(100 - (100 - hasta) * suave);
      if (t < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [hasta, retrasoMs, duracionMs]);

  return <>{soles.format(valor)}</>;
}
