"use client";

import { useEffect } from "react";
import EncabezadoPagina from "@/components/EncabezadoPagina";

export default function ErrorTipoCambio({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="contenedor">
      <EncabezadoPagina titulo="Tipo de cambio" />
      <div role="alert" className="mt-10 max-w-xl border-l-4 border-gasto pl-6">
        <h2 className="text-xl font-bold">No pudimos obtener el tipo de cambio</h2>
        <p className="mt-2 text-apagado">
          El servicio no respondió. Revisa tu conexión o inténtalo de nuevo en unos segundos.
        </p>
        <button type="button" onClick={() => retry()} className="boton mt-6">
          Reintentar
        </button>
      </div>
    </div>
  );
}
