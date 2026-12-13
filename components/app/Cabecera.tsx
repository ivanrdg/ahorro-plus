/** Título de cada sección de la app, con espacio para acciones a la derecha. */
export default function Cabecera({
  titulo,
  antetitulo,
  children,
}: {
  titulo: string;
  antetitulo?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="app-contenedor flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-8 pb-6 lg:pt-12">
      <div>
        {antetitulo && <p className="mb-1 text-apagado first-letter:uppercase">{antetitulo}</p>}
        <h1 className="text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold">{titulo}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
