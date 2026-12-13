import Cabecera from "@/components/app/Cabecera";

/**
 * Esqueletos de carga de la app privada: la misma forma que la pantalla real,
 * así nada salta cuando llegan los datos. El pulso se apaga con «reducir movimiento».
 */

/** Un bloque gris. Tamaño y forma por clases. */
function Hueso({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`block rounded-md bg-linea ${className}`} />;
}

/** Envoltorio común: anuncia la carga a lectores de pantalla y pulsa. */
function Cargando({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div aria-busy="true" className="motion-safe:animate-pulse">
      <p role="status" className="sr-only">
        Cargando {titulo.toLowerCase()}…
      </p>
      {children}
    </div>
  );
}

function CampoHueso() {
  return (
    <div className="grid gap-1">
      <Hueso className="h-4 w-20" />
      <Hueso className="h-11 w-full rounded-xl" />
    </div>
  );
}

/** Columna derecha con un formulario (metas y presupuestos). */
function FormularioHueso({ campos }: { campos: number }) {
  return (
    <div className="hoja grid gap-5 p-5 sm:p-6">
      <Hueso className="h-5 w-32" />
      {Array.from({ length: campos }, (_, i) => (
        <CampoHueso key={i} />
      ))}
      <Hueso className="h-11 w-full rounded-xl" />
    </div>
  );
}

export function CargandoMovimientos() {
  return (
    <Cargando titulo="Movimientos">
      <Cabecera titulo="Movimientos">
        <Hueso className="h-11 w-60 rounded-xl" />
      </Cabecera>
      <div className="app-contenedor grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
        <div className="grid gap-6">
          <div className="hoja grid gap-4 p-5">
            {Array.from({ length: 4 }, (_, i) => (
              <CampoHueso key={i} />
            ))}
            <Hueso className="h-11 w-full rounded-xl" />
          </div>
          <Hueso className="h-11 w-full rounded-xl" />
        </div>
        <div className="hoja">
          <div className="flex items-center justify-between gap-4 border-b border-linea p-5 sm:px-7">
            <div className="grid min-w-0 flex-1 gap-2">
              <Hueso className="h-5 w-36 max-w-full" />
              <Hueso className="h-4 w-56 max-w-full" />
            </div>
            <Hueso className="h-11 w-32 shrink-0 rounded-xl" />
          </div>
          <div className="grid gap-5 p-5 sm:px-7">
            {[4, 3].map((filas, d) => (
              <div key={d}>
                <Hueso className="mb-2 h-4 w-24" />
                {Array.from({ length: filas }, (_, i) => (
                  <div key={i} className="flex items-center gap-3 py-2.5">
                    <div className="grid flex-1 gap-1.5">
                      <Hueso className="h-4 w-2/5" />
                      <Hueso className="h-3.5 w-1/4" />
                    </div>
                    <Hueso className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Cargando>
  );
}

export function CargandoMetas() {
  return (
    <Cargando titulo="Metas">
      <Cabecera titulo="Metas" antetitulo={<Hueso className="my-0.5 h-5 w-44" />} />
      <div className="app-contenedor grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid gap-6">
          {[0, 1].map((i) => (
            <div key={i} className="hoja grid gap-5 p-5 sm:p-7">
              <div className="grid gap-2">
                <Hueso className="h-6 w-48" />
                <Hueso className="h-4 w-32" />
              </div>
              <div className="grid gap-3">
                <div className="flex items-end justify-between gap-2">
                  <Hueso className="h-9 w-40" />
                  <Hueso className="h-4 w-28" />
                </div>
                <Hueso className="h-2.5 w-full rounded-full" />
                <Hueso className="h-4 w-4/5" />
              </div>
              <div className="flex gap-2">
                <Hueso className="h-11 min-w-0 flex-1 rounded-xl" />
                <Hueso className="h-11 w-24 shrink-0 rounded-xl" />
                <Hueso className="h-11 w-24 shrink-0 rounded-xl" />
              </div>
              <div className="-mx-5 -mb-5 flex min-h-[4.25rem] items-center border-t border-linea px-5 sm:-mx-7 sm:-mb-7 sm:px-7">
                <Hueso className="h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
        <FormularioHueso campos={3} />
      </div>
    </Cargando>
  );
}

export function CargandoPresupuestos() {
  return (
    <Cargando titulo="Presupuestos">
      <Cabecera titulo="Presupuestos" antetitulo={<Hueso className="my-0.5 h-5 w-48" />} />
      <div className="app-contenedor grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="hoja">
          <div className="grid gap-2 border-b border-linea p-5 sm:p-7">
            <Hueso className="h-4 w-64" />
            <Hueso className="h-9 w-56" />
          </div>
          <div className="divide-y divide-linea">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="grid gap-3 p-5 sm:px-7">
                <div className="flex h-6 items-center justify-between gap-4">
                  <Hueso className="h-5 w-32" />
                  <Hueso className="h-4 w-24" />
                </div>
                <Hueso className="h-2 w-full rounded-full" />
                <div className="flex h-10 items-center justify-between gap-4">
                  <Hueso className="h-4 w-3/5" />
                  <Hueso className="h-4 w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <FormularioHueso campos={2} />
      </div>
    </Cargando>
  );
}

export function CargandoLecciones({ total }: { total: number }) {
  return (
    <Cargando titulo="Lecciones">
      <Cabecera titulo="Lecciones" antetitulo={<Hueso className="my-0.5 h-5 w-36" />}>
        <Hueso className="h-11 w-56 rounded-xl" />
      </Cabecera>
      <div className="app-contenedor grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="hoja">
          <div className="grid gap-2 border-b border-linea p-5 sm:p-7">
            <Hueso className="h-4 w-24" />
            <Hueso className="h-12 w-28" />
            <Hueso className="mt-1 h-2 w-full rounded-full" />
          </div>
          <div className="divide-y divide-linea">
            {Array.from({ length: total }, (_, i) => (
              <div key={i} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-4 p-5 sm:px-7">
                <Hueso className="size-6 rounded-full" />
                <div className="grid gap-1.5">
                  <Hueso className="h-5 w-1/2" />
                  <Hueso className="h-4 w-4/5" />
                </div>
                <Hueso className="h-4 w-12" />
              </div>
            ))}
          </div>
        </div>
        <div className="hoja overflow-hidden">
          <div className="grid gap-3 bg-oscuro p-5 sm:p-6">
            <span aria-hidden className="block size-7 rounded-md bg-oscuro-texto/15" />
            <span aria-hidden className="block h-5 w-36 rounded-md bg-oscuro-texto/15" />
            <span aria-hidden className="block h-10 w-full rounded-md bg-oscuro-texto/10" />
            <span aria-hidden className="block h-11 w-36 rounded-lg bg-oscuro-texto/15" />
          </div>
          <div className="grid gap-3 p-5 sm:p-6">
            <Hueso className="h-5 w-36" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex justify-between gap-3 py-1">
                <Hueso className="h-4 w-20" />
                <Hueso className="h-4 w-32" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Cargando>
  );
}
