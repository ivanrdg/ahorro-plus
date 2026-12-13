import Link from "next/link";
import { Suspense } from "react";
import { CircleAlert, Users } from "lucide-react";
import { DatosCargando, DatosDelDia } from "@/components/DatosDelDia";
import MaquetaApp from "@/components/MaquetaApp";
import { PoderDeCompra, PoderDeCompraCargando } from "@/components/PoderDeCompra";
import TarjetaCuenta from "@/components/app/TarjetaCuenta";
import { lecciones } from "@/lib/datos/lecciones";

const URL_LIVE = (process.env.LIVE_ORIGIN ?? "http://localhost:5173").replace(/\/$/, "");

/** Cada función con un pedacito real de la app, no un ícono genérico. */
const FUNCIONES = [
  {
    titulo: "Todas tus cuentas",
    texto: "Efectivo, Yape, banco y tarjeta, cada una con su saldo. Lo que debes en la tarjeta se ve aparte.",
    muestra: (
      <div className="grid grid-cols-2 gap-2 [&_.cifra]:!text-lg [&>div]:min-h-0 [&>div]:p-3">
        <TarjetaCuenta nombre="Efectivo" tipo="efectivo" saldo={84.5} />
        <TarjetaCuenta nombre="Yape" tipo="billetera" saldo={186} />
      </div>
    ),
  },
  {
    titulo: "Registro en segundos",
    texto: "Monto, categoría y listo. Si pagaste en dólares, se convierte con el tipo de cambio del día.",
    muestra: (
      <div className="flex items-stretch overflow-hidden rounded-xl border border-linea bg-superficie text-lg">
        <span className="bg-tinta px-3 py-2 font-semibold text-fondo">US$</span>
        <span className="cifra flex-1 px-3 py-2">25.00</span>
        <span className="self-center px-3 text-sm text-apagado">= S/ 86.77</span>
      </div>
    ),
  },
  {
    titulo: "Presupuestos que avisan",
    texto: "Ponle un límite a cada categoría. Al llegar al 80 % te avisa y te dice cuánto puedes gastar por día.",
    muestra: (
      <div>
        <p className="flex justify-between text-sm">
          <span className="font-semibold">Comida</span>
          <span className="text-acento-texto">88 %, cerca del límite</span>
        </p>
        <div className="relative mt-2 h-2 rounded-full bg-linea">
          <div className="h-full w-[88%] rounded-full bg-acento" />
          <span className="absolute -top-1.5 left-[80%] h-5 w-0.5 rounded-full bg-tinta" />
        </div>
      </div>
    ),
  },
  {
    titulo: "Metas con plan",
    texto: "Dile cuánto necesitas y para cuándo. Ahorro+ calcula cuánto separar cada mes.",
    muestra: (
      <div>
        <p className="flex justify-between gap-3 text-sm">
          <span className="font-semibold">Fondo de emergencia</span>
          <span className="text-apagado">S/ 800 de S/ 4,500</span>
        </p>
        <div className="mt-2 h-2 rounded-full bg-linea">
          <div className="h-full w-[18%] rounded-full bg-tinta" />
        </div>
        <p className="mt-2 text-sm text-apagado">Separa S/ 616.67 al mes hasta junio.</p>
      </div>
    ),
  },
  {
    titulo: "Lo que dice tu mes",
    texto: "Frases claras sobre tu plata: si vas a pasarte, en qué gastaste más que el mes pasado y cuánto le quita la inflación.",
    muestra: (
      <p className="flex gap-2 text-sm leading-snug">
        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-gasto" />A este ritmo vas a gastar S/ 3,136 este mes, más de lo
        que entró.
      </p>
    ),
  },
  {
    titulo: "Calculadoras honestas",
    texto: "Simula un préstamo y mira su TCEA, proyecta tu ahorro con intereses y calcula lo que la inflación le quita.",
    muestra: (
      <p className="flex items-baseline gap-3">
        <span className="text-sm text-apagado">TEA 45 %</span>
        <span aria-hidden className="h-px flex-1 bg-linea" />
        <span className="cifra text-2xl text-gasto">TCEA 46.4 %</span>
      </p>
    ),
  },
];

const PREGUNTAS = [
  {
    p: "¿Cuesta algo?",
    r: "No. Ahorro+ es gratis: es un proyecto académico de educación financiera.",
  },
  {
    p: "¿Se conecta con mi banco?",
    r: "No. Tú registras tus movimientos; así nadie más necesita tus claves y aprendes a mirar en qué se va tu plata.",
  },
  {
    p: "¿Dónde se guardan mis datos?",
    r: "En una base de datos asociada a tu cuenta. El inicio de sesión lo maneja Clerk, así que Ahorro+ nunca ve tu contraseña.",
  },
  {
    p: "¿De dónde salen el dólar y la inflación?",
    r: "El tipo de cambio viene de ExchangeRate-API y la inflación y la tasa de referencia, de las series oficiales del BCRP.",
  },
  {
    p: "¿Esto es asesoría financiera?",
    r: "No. Te ayuda a ordenarte y a entender los conceptos; para decisiones grandes, consulta a un profesional.",
  },
];

export default function Inicio() {
  return (
    <>
      <section className="contenedor grid items-center gap-x-12 gap-y-14 pt-12 pb-20 lg:grid-cols-[0.85fr_1.15fr] lg:pt-20 lg:pb-24">
        <div>
          <h1 className="text-[clamp(2.6rem,6vw,4.4rem)] font-bold">Tu plata en orden. En soles.</h1>
          <p className="mt-6 max-w-lg text-lg text-apagado">
            Registra lo que entra y sale de tus cuentas, ponte presupuestos y metas, y aprende finanzas con datos reales del
            Banco Central de Reserva del Perú. Gratis.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/registro" className="boton">
              Crear mi cuenta
            </Link>
            <Link href="/aprender" className="boton-secundario">
              Ver las lecciones
            </Link>
          </div>
          <p className="mt-5 text-sm text-apagado">
            ¿Ya tienes cuenta?{" "}
            <Link href="/entrar" className="enlace">
              Entra aquí
            </Link>
          </p>
        </div>
        <MaquetaApp />
      </section>

      <section aria-labelledby="titulo-datos" className="bg-oscuro text-oscuro-texto">
        <div className="contenedor grid gap-4 py-8 md:grid-cols-[9rem_1fr] md:items-center md:gap-10">
          <h2 id="titulo-datos" className="text-lg font-bold">
            Hoy en el Perú
          </h2>
          <Suspense fallback={<DatosCargando />}>
            <DatosDelDia />
          </Suspense>
        </div>
      </section>

      <section id="funciones" aria-labelledby="titulo-funciones" className="contenedor mt-24 scroll-mt-20">
        <div className="grid gap-4 md:grid-cols-2 md:items-end md:gap-14">
          <h2 id="titulo-funciones" className="titular text-[clamp(1.9rem,4vw,2.8rem)] font-bold">
            Todo lo que necesitas para llegar a fin de mes
          </h2>
          <p className="max-w-md text-apagado">
            Lo que hacen las apps de finanzas personales, pensado para el Perú: soles y dólares, Yape y tarjetas, y datos del BCRP.
          </p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map((f) => (
            <li key={f.titulo} className="tarjeta flex flex-col gap-5 p-5 sm:p-6">
              <div className="flex min-h-32 flex-col justify-center rounded-xl bg-fondo p-4">{f.muestra}</div>
              <div>
                <h3 className="text-lg font-semibold">{f.titulo}</h3>
                <p className="mt-1.5 text-apagado">{f.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-inflacion" className="contenedor mt-28 grid items-center gap-x-14 gap-y-12 md:grid-cols-[1fr_1.05fr]">
        <div>
          <h2 id="titulo-inflacion" className="text-[clamp(2.2rem,5vw,3.6rem)] font-bold">
            Tu dinero no vale lo mismo cada mes.
          </h2>
          <p className="mt-6 max-w-lg text-lg text-apagado">
            La inflación hace que lo que guardas compre un poco menos cada año. Por eso Ahorro+ no solo suma y resta: te enseña a
            hacer que tu ahorro rinda más que los precios.
          </p>
          <Link href="/aprender/inflacion" className="boton-secundario mt-8">
            Entender la inflación
          </Link>
        </div>
        <Suspense fallback={<PoderDeCompraCargando />}>
          <PoderDeCompra />
        </Suspense>
      </section>

      <section aria-labelledby="titulo-ruta" className="contenedor mt-28">
        <div className="grid gap-4 md:grid-cols-2 md:items-end md:gap-14">
          <h2 id="titulo-ruta" className="titular text-[clamp(1.9rem,4vw,2.8rem)] font-bold">
            Seis lecciones, en orden
          </h2>
          <p className="max-w-md text-apagado">
            Abiertas para todos. Con tu cuenta, tu avance se guarda. El contenido se basa en los materiales de educación financiera
            de la SBS y el BCRP.
          </p>
        </div>

        {/* La ruta: una línea con seis paradas (horizontal en pantallas grandes). */}
        <ol className="relative mt-12 grid gap-8 before:absolute before:top-5 before:bottom-5 before:left-5 before:w-0.5 before:bg-linea lg:grid-cols-6 lg:gap-6 lg:before:top-5 lg:before:right-5 lg:before:bottom-auto lg:before:h-0.5 lg:before:w-auto">
          {lecciones.map((l) => (
            <li key={l.id} className="relative">
              <Link href={`/aprender/${l.id}`} className="group grid grid-cols-[2.5rem_1fr] gap-x-4 lg:grid-cols-1 lg:gap-y-4">
                <span className="titular grid size-10 place-items-center rounded-xl border border-linea bg-superficie font-bold transition-colors group-hover:border-tinta group-hover:bg-tinta group-hover:text-fondo">
                  {l.orden}
                </span>
                <span>
                  <span className="block text-lg leading-snug font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-acento">
                    {l.titulo}
                  </span>
                  <span className="mt-1 block text-sm text-apagado">{l.minutos} minutos</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="titulo-live" className="contenedor mt-28">
        <div className="relative isolate grid gap-8 overflow-hidden rounded-tarjeta bg-oscuro p-8 text-oscuro-texto sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
          <div aria-hidden className="absolute -bottom-24 -left-16 -z-10 size-64 rounded-full bg-acento/90" />
          <div>
            <Users aria-hidden className="size-9" />
            <h2 id="titulo-live" className="titular mt-4 text-[clamp(1.7rem,3.5vw,2.4rem)] font-bold">
              Aprende jugando con tus amigos
            </h2>
            <p className="mt-3 max-w-xl text-oscuro-texto/80">
              En Ahorro+ Live creas una sala, tus amigos entran con un código desde su celular y responden las preguntas de una
              lección en vivo. Gana quien acierta más rápido.
            </p>
          </div>
          <a
            href={URL_LIVE}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-acento px-6 font-semibold text-[#121212] transition hover:brightness-105"
          >
            Jugar en Ahorro+ Live
          </a>
        </div>
      </section>

      <section aria-labelledby="titulo-preguntas" className="contenedor mt-28 grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <h2 id="titulo-preguntas" className="titular text-[clamp(1.9rem,4vw,2.8rem)] font-bold">
          Preguntas frecuentes
        </h2>
        <div className="divide-y divide-linea border-y border-linea">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {q.p}
                <span aria-hidden className="text-2xl font-normal text-apagado transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-prose pb-5 text-apagado">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contenedor mt-28 text-center">
        <h2 className="titular mx-auto max-w-2xl text-[clamp(2rem,4.5vw,3.2rem)] font-bold">Empieza con tu próximo gasto.</h2>
        <p className="mx-auto mt-4 max-w-md text-apagado">Crear tu cuenta toma un minuto. Puedes entrar con Google o con tu correo.</p>
        <Link href="/registro" className="boton mt-8">
          Crear mi cuenta
        </Link>
      </section>
    </>
  );
}
