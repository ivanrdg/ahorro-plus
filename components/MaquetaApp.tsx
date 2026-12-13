import { LayoutDashboard, PiggyBank, Plus, ReceiptText, Target, WalletCards } from "lucide-react";
import BarrasCategorias from "@/components/app/BarrasCategorias";
import TarjetaCuenta from "@/components/app/TarjetaCuenta";
import Observaciones from "@/components/app/Observaciones";
import Logo from "@/components/Logo";
import { soles } from "@/lib/formato";

/**
 * La app de verdad, con datos de ejemplo, dentro de una ventana: lo primero que
 * ve quien llega es el producto, no una ilustración.
 */
const CUENTAS = [
  { nombre: "BCP sueldo", tipo: "banco" as const, saldo: 1420.5 },
  { nombre: "Yape", tipo: "billetera" as const, saldo: 186 },
  { nombre: "Visa", tipo: "tarjeta" as const, saldo: -312.4 },
];

const CATEGORIAS = [
  { id: "vivienda", total: 650 },
  { id: "comida", total: 382.5, limite: 450 },
  { id: "transporte", total: 164, limite: 180 },
  { id: "salidas", total: 171, limite: 150 },
];

const OBSERVACIONES = [
  { tono: "alerta" as const, texto: "Pasaste tu presupuesto de Salidas: llevas S/ 171.00 de S/ 150.00." },
  { tono: "bien" as const, texto: "A este ritmo terminarías el mes con unos S/ 640.00 libres para ahorrar." },
];

const MENU = [
  { icono: LayoutDashboard, texto: "Resumen", activo: true },
  { icono: ReceiptText, texto: "Movimientos" },
  { icono: WalletCards, texto: "Cuentas" },
  { icono: Target, texto: "Presupuestos" },
  { icono: PiggyBank, texto: "Metas" },
];

export default function MaquetaApp() {
  return (
    <figure className="relative">
      <div
        aria-hidden
        inert
        className="overflow-hidden rounded-2xl border border-linea bg-fondo shadow-[0_30px_70px_-30px_rgba(0,0,0,0.35)]"
      >
        <div className="flex items-center gap-1.5 border-b border-linea bg-superficie px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-linea" />
          <span className="size-2.5 rounded-full bg-linea" />
          <span className="size-2.5 rounded-full bg-linea" />
          <span className="ml-3 rounded-lg bg-fondo px-3 py-0.5 text-xs text-apagado">Ahorro+ · Resumen</span>
        </div>
        <div className="grid grid-cols-[9.5rem_1fr] text-[0.8rem] max-sm:grid-cols-1">
          <div className="hidden flex-col gap-1 border-r border-linea bg-superficie p-3 sm:flex">
            <p className="titular mb-2 flex items-center gap-1.5 font-bold">
              <Logo className="size-5" /> Ahorro+
            </p>
            <p className="mb-2 flex items-center justify-center gap-1 rounded-lg bg-tinta py-1.5 font-semibold text-fondo">
              <Plus className="size-3.5" /> Registrar
            </p>
            {MENU.map(({ icono: Icono, texto, activo }) => (
              <p
                key={texto}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${activo ? "bg-tinta font-semibold text-fondo" : "text-apagado"}`}
              >
                <Icono className="size-3.5" /> {texto}
              </p>
            ))}
          </div>
          <div className="grid gap-2.5 p-3 sm:p-4">
            <div className="relative isolate overflow-hidden rounded-xl bg-oscuro p-3.5 text-oscuro-texto">
              <span className="absolute -top-12 -right-10 -z-10 size-32 rounded-full bg-acento" />
              <p className="text-oscuro-texto/65">Tienes en total</p>
              <p className="cifra text-3xl">{soles.format(1294.1)}</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 [&_.cifra]:!text-sm [&>div]:min-h-0 [&>div]:p-2 [&_p.text-xs]:hidden">
                {CUENTAS.map((c) => (
                  <TarjetaCuenta key={c.nombre} {...c} oscuro />
                ))}
              </div>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2">
              <div className="rounded-xl border border-linea bg-superficie p-3 [&_li]:grid-cols-[4.5rem_1fr_auto] [&_li]:gap-2 [&_span]:text-xs">
                <p className="mb-2 font-semibold">En qué se fue</p>
                <BarrasCategorias filas={CATEGORIAS} />
              </div>
              <div className="rounded-xl border border-linea bg-superficie p-3 text-xs [&_p]:leading-snug">
                <p className="mb-2 font-semibold">Lo que dice tu mes</p>
                <Observaciones lista={OBSERVACIONES} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        Vista de la app: saldo total, cuentas, gasto por categoría con presupuestos y observaciones del mes.
      </figcaption>
    </figure>
  );
}
