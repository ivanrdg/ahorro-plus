import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Encabezado />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <PiePagina />
    </div>
  );
}
