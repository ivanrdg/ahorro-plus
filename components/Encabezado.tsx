"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Menu, Moon, Sun, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useTema } from "@/context/TemaContext";

const enlaces = [
  { href: "/#funciones", texto: "Qué puedes hacer" },
  { href: "/aprender", texto: "Lecciones" },
  { href: "/tipo-cambio", texto: "Tipo de cambio" },
];

/** Entrar / Crear cuenta, o el acceso a la app si ya hay sesión. */
function Acceso({ movil = false }: { movil?: boolean }) {
  const { isLoaded, isSignedIn } = useAuth();
  const ancho = movil ? "w-full" : "";
  if (!isLoaded) return <span aria-hidden className={`block h-11 ${movil ? "w-full" : "w-40"}`} />;
  if (isSignedIn) {
    return (
      <Link href="/app" className={`boton min-h-11 px-5 ${ancho}`}>
        Ir a mi cuenta
      </Link>
    );
  }
  return (
    <div className={`flex items-center gap-2 ${movil ? "flex-col items-stretch" : ""}`}>
      <Link href="/entrar" className={`inline-flex min-h-11 items-center justify-center px-3 font-semibold hover:text-primario ${ancho}`}>
        Entrar
      </Link>
      <Link href="/registro" className={`boton min-h-11 px-5 ${ancho}`}>
        Crear cuenta
      </Link>
    </div>
  );
}

export default function Encabezado() {
  const ruta = usePathname();
  const { tema, alternar } = useTema();
  const [abierto, setAbierto] = useState(false);
  const esActivo = (href: string) => !href.includes("#") && (ruta === href || ruta.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-20 border-b border-linea bg-fondo/92 backdrop-blur">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Link href="/" className="titular flex items-center gap-2.5 text-xl font-extrabold">
          <Logo />
          Ahorro+
        </Link>

        <nav aria-label="Principal" className="hidden h-full md:block">
          <ul className="flex h-full items-stretch gap-7">
            {enlaces.map((e) => (
              <li key={e.href} className="flex">
                <Link
                  href={e.href}
                  aria-current={esActivo(e.href) ? "page" : undefined}
                  className="flex items-center border-y-[3px] border-transparent font-semibold text-apagado transition-colors hover:text-tinta aria-[current=page]:border-b-acento aria-[current=page]:text-tinta"
                >
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden md:block">
            <Acceso />
          </div>
          <button
            type="button"
            onClick={alternar}
            aria-label={tema === "oscuro" ? "Usar tema claro" : "Usar tema oscuro"}
            className="grid size-11 cursor-pointer place-items-center rounded-lg text-apagado transition-colors hover:text-tinta"
          >
            {tema === "oscuro" ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
          </button>
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label="Menú"
            className="grid size-11 cursor-pointer place-items-center rounded-lg md:hidden"
          >
            {abierto ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
          </button>
        </div>
      </div>

      {abierto && (
        <nav id="menu-movil" aria-label="Principal" className="border-t border-linea md:hidden">
          <ul className="contenedor flex flex-col py-2">
            {enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  onClick={() => setAbierto(false)}
                  aria-current={esActivo(e.href) ? "page" : undefined}
                  className="block border-l-[3px] border-transparent py-3 pl-3 font-semibold aria-[current=page]:border-acento"
                >
                  {e.texto}
                </Link>
              </li>
            ))}
            <li className="border-t border-linea pt-4 pb-2">
              <Acceso movil />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
