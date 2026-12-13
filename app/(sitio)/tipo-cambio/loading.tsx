import EncabezadoPagina from "@/components/EncabezadoPagina";

export default function Cargando() {
  return (
    <div className="contenedor" aria-busy="true" aria-live="polite">
      <EncabezadoPagina titulo="Tipo de cambio">
        <p>Consultando el tipo de cambio del día…</p>
      </EncabezadoPagina>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="h-56 animate-pulse rounded-tarjeta bg-oscuro" />
        <div className="tarjeta h-56 animate-pulse" />
      </div>
    </div>
  );
}
