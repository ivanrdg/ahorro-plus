/** Título de cada página interna: grande, expandido y con su explicación al lado. */
export default function EncabezadoPagina({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <header className="grid gap-4 border-b border-linea pt-12 pb-10 md:grid-cols-[1fr_1fr] md:items-end md:gap-14 md:pt-16">
      <h1 className="text-[clamp(2.3rem,5.5vw,3.8rem)] font-extrabold">{titulo}</h1>
      {children && <div className="max-w-md text-lg text-apagado">{children}</div>}
    </header>
  );
}
