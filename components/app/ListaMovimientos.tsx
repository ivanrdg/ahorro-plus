"use client";

import { useState, useTransition } from "react";
import { ArrowLeftRight, Trash2 } from "lucide-react";
import ModalConfirmar from "@/components/ModalConfirmar";
import { useRegistro } from "@/context/RegistroContext";
import { nombreCategoria } from "@/lib/categorias";
import { diaCortoDe } from "@/lib/fechas";
import type { Mov } from "@/lib/finanzas";
import { soles } from "@/lib/formato";
import { eliminarMovimiento } from "@/lib/servidor/acciones";

const dolares = { format: (n: number) => `US$ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` };

/** Movimientos agrupados por día. Con `editable`, cada fila se puede eliminar. */
export default function ListaMovimientos({
  movs,
  cuentas,
  editable = false,
}: {
  movs: Mov[];
  cuentas: Record<string, string>;
  editable?: boolean;
}) {
  const { avisar } = useRegistro();
  const [porEliminar, setPorEliminar] = useState<Mov | null>(null);
  const [pendiente, iniciar] = useTransition();

  const dias = new Map<string, Mov[]>();
  for (const m of movs) dias.set(m.fecha, [...(dias.get(m.fecha) ?? []), m]);

  function confirmar() {
    const m = porEliminar;
    if (!m) return;
    iniciar(async () => {
      const r = await eliminarMovimiento(m.id);
      avisar(r.mensaje);
      setPorEliminar(null);
    });
  }

  return (
    <>
      <div className="grid gap-5">
        {[...dias.entries()].map(([fecha, lista]) => (
          <section key={fecha} aria-label={diaCortoDe(fecha)}>
            <h3 className="border-b border-dashed border-linea pb-1.5 text-sm font-semibold text-apagado">{diaCortoDe(fecha)}</h3>
            <ul>
              {lista.map((m) => {
                const titulo = m.descripcion || nombreCategoria(m.categoria);
                const signo = m.tipo === "ingreso" ? "+" : m.tipo === "gasto" ? "−" : "";
                const color = m.tipo === "ingreso" ? "text-ingreso" : m.tipo === "gasto" ? "text-gasto" : "text-apagado";
                return (
                  <li key={m.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{titulo}</p>
                      <p className="truncate text-sm text-apagado">
                        {m.tipo === "transferencia" ? (
                          <>
                            <ArrowLeftRight aria-hidden className="inline size-3.5" /> {cuentas[m.cuentaId] ?? "Cuenta"} a{" "}
                            {cuentas[m.cuentaDestinoId ?? ""] ?? "otra cuenta"}
                          </>
                        ) : (
                          <>
                            {m.descripcion ? `${nombreCategoria(m.categoria)}, ` : ""}
                            {cuentas[m.cuentaId] ?? "Cuenta archivada"}
                          </>
                        )}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`font-bold tabular-nums ${color}`}>
                        {signo} {soles.format(m.monto)}
                      </p>
                      {m.moneda === "USD" && m.montoOriginal !== null && (
                        <p className="text-xs text-apagado tabular-nums">{dolares.format(m.montoOriginal)}</p>
                      )}
                    </div>
                    {editable && (
                      <button
                        type="button"
                        onClick={() => setPorEliminar(m)}
                        aria-label={`Eliminar ${titulo}`}
                        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-apagado transition-colors hover:bg-gasto/10 hover:text-gasto"
                      >
                        <Trash2 aria-hidden className="size-5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {editable && (
        <ModalConfirmar
          abierto={porEliminar !== null}
          titulo="¿Eliminar este movimiento?"
          descripcion={
            porEliminar
              ? `«${porEliminar.descripcion || nombreCategoria(porEliminar.categoria)}» por ${soles.format(porEliminar.monto)}. El saldo de la cuenta se recalcula y no se puede deshacer.`
              : ""
          }
          textoConfirmar={pendiente ? "Eliminando…" : "Eliminar"}
          onConfirmar={confirmar}
          onCerrar={() => setPorEliminar(null)}
        />
      )}
    </>
  );
}
