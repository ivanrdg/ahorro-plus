"use client";

import { useEffect, useId, useRef, useState } from "react";
import { soles } from "@/lib/formato";

type Punto = { dia: number; total: number };

const AL = 200;
const M = { arriba: 16, derecha: 12, abajo: 26, izquierda: 12 };

/**
 * Gasto acumulado del mes, día por día, frente a lo que entró.
 * Pasando el puntero (o con las flechas) se ve el total de cada día.
 */
export default function CurvaGasto({ puntos, dias, ingresos }: { puntos: Punto[]; dias: number; ingresos: number }) {
  const [activo, setActivo] = useState<number | null>(null);
  const id = useId();
  // El ancho del dibujo es el ancho real del contenedor: así el texto mide 12 px en cualquier pantalla.
  const caja = useRef<HTMLDivElement>(null);
  const [AN, setAN] = useState(560);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const medir = () => setAN(Math.max(280, Math.round(el.clientWidth)));
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  if (puntos.length === 0) return null;

  const tope = Math.max(ingresos, puntos.at(-1)!.total, 1) * 1.08;
  const x = (dia: number) => M.izquierda + ((dia - 1) / Math.max(dias - 1, 1)) * (AN - M.izquierda - M.derecha);
  const y = (v: number) => AL - M.abajo - (v / tope) * (AL - M.arriba - M.abajo);

  const linea = puntos.map((p, i) => `${i ? "L" : "M"}${x(p.dia).toFixed(1)} ${y(p.total).toFixed(1)}`).join("");
  const area = `${linea}L${x(puntos.at(-1)!.dia).toFixed(1)} ${y(0)}L${x(1)} ${y(0)}Z`;
  const p = activo !== null ? puntos[activo] : null;
  const pasaIngreso = ingresos > 0 && puntos.at(-1)!.total > ingresos;

  function mover(e: React.PointerEvent<SVGSVGElement>) {
    const borde = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - borde.left) / borde.width) * AN;
    const dia = Math.round(((rel - M.izquierda) / (AN - M.izquierda - M.derecha)) * (dias - 1)) + 1;
    setActivo(Math.min(puntos.length - 1, Math.max(0, dia - 1)));
  }

  function teclado(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const actual = activo ?? puntos.length - 1;
    setActivo(Math.min(puntos.length - 1, Math.max(0, actual + (e.key === "ArrowRight" ? 1 : -1))));
  }

  return (
    <figure>
      <div ref={caja} className="relative">
        <svg
          viewBox={`0 0 ${AN} ${AL}`}
          className="block h-auto w-full touch-none outline-none focus-visible:outline-3 focus-visible:outline-acento"
          role="img"
          aria-labelledby={`${id}-desc`}
          tabIndex={0}
          onPointerMove={mover}
          onPointerLeave={() => setActivo(null)}
          onKeyDown={teclado}
          onBlur={() => setActivo(null)}
        >
          {[0.5, 1].map((f) => (
            <line key={f} x1={M.izquierda} x2={AN - M.derecha} y1={y(tope * f)} y2={y(tope * f)} className="stroke-linea" strokeWidth="1" />
          ))}
          <line x1={M.izquierda} x2={AN - M.derecha} y1={y(0)} y2={y(0)} className="stroke-apagado/50" strokeWidth="1" />
          {ingresos > 0 && (
            <g>
              <line x1={M.izquierda} x2={AN - M.derecha} y1={y(ingresos)} y2={y(ingresos)} className="stroke-acento" strokeWidth="2" strokeDasharray="5 4" />
              <text x={AN - M.derecha} y={y(ingresos) - 7} textAnchor="end" className="fill-acento-texto text-[12px] font-semibold">
                Lo que entró: {soles.format(ingresos)}
              </text>
            </g>
          )}
          <path d={area} className={pasaIngreso ? "fill-gasto/10" : "fill-primario/10"} />
          <path d={linea} fill="none" className={pasaIngreso ? "stroke-gasto" : "stroke-primario"} strokeWidth="2" strokeLinejoin="round" />
          <circle cx={x(puntos.at(-1)!.dia)} cy={y(puntos.at(-1)!.total)} r="4.5" className={`${pasaIngreso ? "fill-gasto" : "fill-primario"} stroke-superficie`} strokeWidth="2" />
          {[1, Math.ceil(dias / 2), dias].map((d) => (
            <text key={d} x={x(d)} y={AL - 6} textAnchor={d === 1 ? "start" : d === dias ? "end" : "middle"} className="fill-apagado text-[12px]">
              Día {d}
            </text>
          ))}
          {p && (
            <g>
              <line x1={x(p.dia)} x2={x(p.dia)} y1={M.arriba} y2={y(0)} className="stroke-tinta/40" strokeWidth="1" />
              <circle cx={x(p.dia)} cy={y(p.total)} r="5" className="fill-tinta stroke-superficie" strokeWidth="2" />
            </g>
          )}
        </svg>
        {p && (
          <p
            className="pointer-events-none absolute top-0 rounded-lg bg-tinta px-2.5 py-1.5 text-sm text-fondo shadow"
            style={{ left: `${(x(p.dia) / AN) * 100}%`, transform: `translateX(${p.dia > dias / 2 ? "-105%" : "5%"})` }}
          >
            Día {p.dia}: <strong className="tabular-nums">{soles.format(p.total)}</strong>
          </p>
        )}
      </div>
      <figcaption id={`${id}-desc`} className="mt-2 text-sm text-apagado">
        Llevas {soles.format(puntos.at(-1)!.total)} gastados al día {puntos.at(-1)!.dia}
        {ingresos > 0 ? (pasaIngreso ? ", más de lo que entró." : `, de ${soles.format(ingresos)} que entraron.`) : "."}
      </figcaption>
    </figure>
  );
}
