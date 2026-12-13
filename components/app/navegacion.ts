import { Calculator, GraduationCap, LayoutDashboard, PiggyBank, ReceiptText, Target, WalletCards } from "lucide-react";

export const SECCIONES = [
  { href: "/app", texto: "Resumen", icono: LayoutDashboard },
  { href: "/app/movimientos", texto: "Movimientos", icono: ReceiptText },
  { href: "/app/cuentas", texto: "Cuentas", icono: WalletCards },
  { href: "/app/presupuestos", texto: "Presupuestos", icono: Target },
  { href: "/app/metas", texto: "Metas", icono: PiggyBank },
  { href: "/app/herramientas", texto: "Calculadoras", icono: Calculator },
  { href: "/app/lecciones", texto: "Lecciones", icono: GraduationCap },
] as const;

export const esActiva = (ruta: string, href: string) =>
  href === "/app" ? ruta === "/app" : ruta === href || ruta.startsWith(`${href}/`);
