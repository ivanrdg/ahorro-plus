"use client";

import { useEffect } from "react";
import Cabecera from "@/components/app/Cabecera";

/** Si la base de datos o Clerk no responden, la barra lateral sigue y se puede reintentar. */
export default function ErrorApp({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Cabecera titulo="No pudimos cargar tus datos" />
      <div role="alert" className="app-contenedor max-w-xl">
        <p className="text-lg text-apagado">
          La conexión con tu cuenta falló por un momento. Tus movimientos siguen guardados; vuelve a intentarlo en
          unos segundos.
        </p>
        <button type="button" onClick={() => retry()} className="boton mt-6">
          Reintentar
        </button>
      </div>
    </>
  );
}
