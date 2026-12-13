import { useId } from "react";

/** Etiqueta + control + mensaje de error, conectados para lectores de pantalla. */
export default function Campo({
  etiqueta,
  error,
  ayuda,
  className = "",
  children,
}: {
  etiqueta: string;
  error?: string;
  ayuda?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const descripcion = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold">
        {etiqueta}
      </label>
      <div className="mt-1">{children({ id, "aria-invalid": Boolean(error), "aria-describedby": descripcion })}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-gasto">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${id}-ayuda`} className="mt-1 text-sm text-apagado">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}
