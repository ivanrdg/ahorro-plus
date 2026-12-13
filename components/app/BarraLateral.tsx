"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { Ellipsis, Moon, Plus, Sun, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useRegistro } from "@/context/RegistroContext";
import { useTema } from "@/context/TemaContext";
import { esActiva, SECCIONES } from "./navegacion";

function BotonTema({ className = "" }: { className?: string }) {
  const { tema, alternar } = useTema();
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={tema === "oscuro" ? "Usar tema claro" : "Usar tema oscuro"}
      className={`grid size-11 cursor-pointer place-items-center rounded-lg transition-colors ${className}`}
    >
      {tema === "oscuro" ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </button>
  );
}

/** Escritorio: barra lateral blanca. Celular: barra de arriba y pestañas abajo. */
export default function BarraLateral() {
  const ruta = usePathname();
  const { abrir } = useRegistro();
  const { user } = useUser();
  const [masAbierto, setMasAbierto] = useState(false);

  const principales = SECCIONES.slice(0, 2);
  const resto = SECCIONES.filter((s) => s.href !== "/app/metas").slice(2);
  const IconoMetas = SECCIONES[4].icono;

  return (
    <>
      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-linea bg-superficie lg:flex">
        <Link href="/" className="titular flex h-18 items-center gap-2.5 px-6 text-xl">
          <Logo /> Ahorro+
        </Link>
        <div className="px-4 pt-2">
          <button
            type="button"
            onClick={() => abrir()}
            className="boton w-full"
          >
            <Plus aria-hidden className="size-5" strokeWidth={2.4} /> Registrar
          </button>
        </div>
        <nav aria-label="Secciones" className="mt-6 flex-1 overflow-y-auto px-3">
          <ul className="grid gap-0.5">
            {SECCIONES.map(({ href, texto, icono: Icono }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={esActiva(ruta, href) ? "page" : undefined}
                  className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-apagado transition-colors hover:bg-fondo hover:text-tinta aria-[current=page]:bg-tinta aria-[current=page]:font-semibold aria-[current=page]:text-fondo"
                >
                  <Icono aria-hidden className="size-[1.15rem] shrink-0" />
                  {texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 border-t border-linea px-5 py-4">
          <UserButton />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{user?.firstName ?? user?.username ?? ""}</span>
          <BotonTema className="text-apagado hover:bg-fondo hover:text-tinta" />
        </div>
      </aside>

      {/* Celular: arriba */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-linea bg-fondo/92 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="titular flex items-center gap-2 text-lg">
          <Logo className="size-7" /> Ahorro+
        </Link>
        <div className="flex items-center gap-1">
          <BotonTema className="text-apagado hover:text-tinta" />
          <UserButton />
        </div>
      </header>

      {/* Celular: pestañas abajo */}
      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-superficie pb-[env(safe-area-inset-bottom)] lg:hidden">
        {masAbierto && (
          <ul id="menu-mas" className="grid grid-cols-2 gap-1 border-b border-linea p-3">
            {resto.map(({ href, texto, icono: Icono }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMasAbierto(false)}
                  aria-current={esActiva(ruta, href) ? "page" : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold aria-[current=page]:bg-tinta aria-[current=page]:text-fondo"
                >
                  <Icono aria-hidden className="size-5" /> {texto}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <ul className="grid grid-cols-5 items-center">
          {principales.map(({ href, texto, icono: Icono }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMasAbierto(false)}
                aria-current={esActiva(ruta, href) ? "page" : undefined}
                className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-apagado aria-[current=page]:text-tinta"
              >
                <Icono aria-hidden className="size-5" /> {texto}
              </Link>
            </li>
          ))}
          <li className="flex justify-center">
            <button
              type="button"
              onClick={() => abrir()}
              aria-label="Registrar movimiento"
              className="grid size-13 -translate-y-3 cursor-pointer place-items-center rounded-2xl bg-acento text-white shadow-[0_8px_20px_rgba(255,90,31,0.35)]"
            >
              <Plus aria-hidden className="size-6" strokeWidth={2.6} />
            </button>
          </li>
          <li>
            <Link
              href="/app/metas"
              onClick={() => setMasAbierto(false)}
              aria-current={esActiva(ruta, "/app/metas") ? "page" : undefined}
              className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-apagado aria-[current=page]:text-tinta"
            >
              <IconoMetas aria-hidden className="size-5" /> Metas
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={() => setMasAbierto((v) => !v)}
              aria-expanded={masAbierto}
              aria-controls="menu-mas"
              className="flex min-h-15 w-full cursor-pointer flex-col items-center justify-center gap-0.5 text-xs font-semibold text-apagado"
            >
              {masAbierto ? <X aria-hidden className="size-5" /> : <Ellipsis aria-hidden className="size-5" />} Más
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
