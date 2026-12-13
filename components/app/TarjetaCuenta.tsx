import { Banknote, CreditCard, Landmark, Smartphone } from "lucide-react";
import { TIPOS_CUENTA, type TipoCuenta } from "@/lib/categorias";
import { soles } from "@/lib/formato";

const ICONOS = { efectivo: Banknote, billetera: Smartphone, banco: Landmark, tarjeta: CreditCard };

/** Una cuenta con su saldo. `oscuro` es para ponerla sobre el panel negro del saldo total. */
export default function TarjetaCuenta({
  nombre,
  tipo,
  saldo,
  oscuro = false,
  children,
}: {
  nombre: string;
  tipo: TipoCuenta;
  saldo: number;
  oscuro?: boolean;
  children?: React.ReactNode;
}) {
  const Icono = ICONOS[tipo];
  const debe = tipo === "tarjeta" && saldo < 0;
  const negativo = saldo < 0 ? (oscuro ? "text-oscuro-acento" : "text-gasto") : "";
  return (
    <div
      className={`flex min-h-26 flex-col justify-between rounded-xl p-3.5 ${
        oscuro ? "bg-white/8 text-oscuro-texto" : "border border-linea bg-superficie"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{nombre}</p>
          <p className={`text-xs ${oscuro ? "text-oscuro-texto/60" : "text-apagado"}`}>{TIPOS_CUENTA[tipo].nombre}</p>
        </div>
        <span
          aria-hidden
          className={`grid size-7 shrink-0 place-items-center rounded-lg ${oscuro ? "bg-white/10" : "bg-fondo"}`}
        >
          <Icono className="size-4" />
        </span>
      </div>
      <p className={`mt-3 ${negativo}`}>
        {debe && <span className="block text-xs font-medium">Debes</span>}
        <span className="cifra block text-[clamp(1.1rem,1.8vw,1.3rem)] leading-tight">{soles.format(debe ? -saldo : saldo)}</span>
      </p>
      {children}
    </div>
  );
}
