import type { Metadata } from "next";
import Avisos from "@/components/app/Avisos";
import BarraLateral from "@/components/app/BarraLateral";
import RegistroRapido from "@/components/app/RegistroRapido";
import { RegistroProvider } from "@/context/RegistroContext";
import { cuentasConSaldo } from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: { default: "Mi cuenta", template: "%s · Ahorro+" } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // Se crea la promesa sin esperarla: el armazón se pinta al instante y el
  // registro rápido la lee con use() cuando se abre.
  const cuentas = usuarioActual().then((u) => cuentasConSaldo(u.id));

  return (
    <RegistroProvider cuentas={cuentas}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <BarraLateral />
        <main id="contenido" className="min-w-0 pb-28 lg:pb-16">
          {children}
        </main>
      </div>
      <RegistroRapido />
      <Avisos />
    </RegistroProvider>
  );
}
