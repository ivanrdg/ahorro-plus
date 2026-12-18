import type { Metadata } from "next";
import { Suspense } from "react";
import { Archive } from "lucide-react";
import BotonAccion from "@/components/app/BotonAccion";
import Cabecera from "@/components/app/Cabecera";
import FormCuenta from "@/components/app/FormCuenta";
import TarjetaCuenta from "@/components/app/TarjetaCuenta";
import { soles } from "@/lib/formato";
import { archivarCuenta } from "@/lib/servidor/acciones";
import { cuentasConSaldo } from "@/lib/servidor/consultas";
import { usuarioActual } from "@/lib/servidor/usuario";

export const metadata: Metadata = { title: "Cuentas" };

export default function Cuentas() {
  return (
    <>
      <Cabecera titulo="Cuentas" />
      <div className="app-contenedor grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] xl:items-start">
        <Suspense fallback={<div className="hoja h-64 animate-pulse" aria-hidden />}>
          <Lista />
        </Suspense>
        <section aria-labelledby="nueva" className="hoja p-5 sm:p-6">
          <h2 id="nueva" className="text-base font-semibold">
            Nueva cuenta
          </h2>
          <p className="mt-1 text-sm text-apagado">Separa tu plata como la tienes en la vida real.</p>
          <div className="mt-5">
            <FormCuenta />
          </div>
        </section>
      </div>
    </>
  );
}

async function Lista() {
  const usuario = await usuarioActual();
  const cuentas = await cuentasConSaldo(usuario.id);
  const disponible = cuentas.filter((c) => c.tipo !== "tarjeta").reduce((s, c) => s + c.saldo, 0);
  const deuda = cuentas.filter((c) => c.tipo === "tarjeta" && c.saldo < 0).reduce((s, c) => s - c.saldo, 0);

  return (
    <section aria-labelledby="mis-cuentas" className="hoja">
      <div className="@container border-b border-linea p-5 sm:p-7">
        <div className="grid gap-4 @min-[28rem]:grid-cols-2">
          <div className="min-w-0">
            <h2 id="mis-cuentas" className="etiqueta">
              Disponible
            </h2>
            <p className="cifra mt-1 break-words text-[clamp(1.5rem,5cqw,2.25rem)] leading-tight">
              {soles.format(disponible)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="etiqueta">Deuda en tarjetas</p>
            <p className={`cifra mt-1 break-words text-[clamp(1.5rem,5cqw,2.25rem)] leading-tight ${deuda > 0 ? "text-gasto" : ""}`}>
              {soles.format(deuda)}
            </p>
          </div>
        </div>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4 p-5 sm:p-7">
        {cuentas.map((c) => (
          <li key={c.id}>
            <TarjetaCuenta nombre={c.nombre} tipo={c.tipo} saldo={c.saldo}>
              <div className="mt-3 flex items-center justify-between border-t border-primario/15 pt-2 text-xs text-apagado">
                <span className="tabular-nums">Empezó con {soles.format(Math.abs(c.saldoInicial))}</span>
                {cuentas.length > 1 && (
                  <BotonAccion
                    accion={archivarCuenta.bind(null, c.id)}
                    titulo={`¿Archivar «${c.nombre}»?`}
                    descripcion="Dejará de aparecer en tu saldo y en el registro. Sus movimientos se quedan en tu historial."
                    confirmar="Archivar"
                    etiqueta={`Archivar ${c.nombre}`}
                    className="relative z-10 grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-tinta/10 hover:text-tinta"
                  >
                    <Archive aria-hidden className="size-4" />
                  </BotonAccion>
                )}
              </div>
            </TarjetaCuenta>
          </li>
        ))}
      </ul>
    </section>
  );
}
