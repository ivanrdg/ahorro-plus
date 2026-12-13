"use client";

import { useEffect } from "react";
import Link from "next/link";

/** Error inesperado en cualquier página pública: explica qué pasó y deja reintentar. */
export default function ErrorGeneral({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="contenedor grid justify-items-start gap-6 py-24 md:py-32">
      <h1 className="text-[clamp(2rem,5vw,3.2rem)] font-extrabold">Esta página no cargó</h1>
      <p className="max-w-md text-lg text-apagado">
        Algo falló al traer los datos. Revisa tu conexión y vuelve a intentarlo.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="boton">
          Reintentar
        </button>
        <Link href="/" className="boton-secundario">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
