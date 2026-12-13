import Link from "next/link";
import Logo from "@/components/Logo";

const puntos = [
  "Tus cuentas, del efectivo a la tarjeta, con su saldo al día.",
  "Presupuestos por categoría que te avisan antes de pasarte.",
  "Metas de ahorro y lecciones que se guardan en tu cuenta.",
];

/** Entrar y registrarse: la promesa de la app a un lado, el formulario al otro. */
export default function CuentaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-oscuro p-12 text-oscuro-texto lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="titular flex items-center gap-2.5 text-xl font-extrabold">
          <Logo /> Ahorro+
        </Link>
        <div>
          <p className="titular max-w-md text-[2.6rem] leading-[1.05] font-extrabold">
            Tu plata en un solo lugar, en soles y sin hojas de cálculo.
          </p>
          <ul className="mt-10 grid max-w-md gap-4 text-oscuro-texto/85">
            {puntos.map((p) => (
              <li key={p} className="grid grid-cols-[1.25rem_1fr] gap-3">
                <span aria-hidden className="mt-2.5 h-0.5 w-full bg-oscuro-acento" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-oscuro-texto/70">Proyecto académico. No es asesoría financiera.</p>
      </aside>
      <main id="contenido" className="flex flex-col items-center justify-center gap-8 px-5 py-12">
        <Link href="/" className="titular flex items-center gap-2.5 text-xl font-extrabold lg:hidden">
          <Logo /> Ahorro+
        </Link>
        {children}
      </main>
    </div>
  );
}
