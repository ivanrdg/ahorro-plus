import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="contenedor grid justify-items-start gap-6 py-24 md:py-32">
      <p aria-hidden className="cifra text-[clamp(6rem,20vw,11rem)] leading-none text-primario/25">404</p>
      <h1 className="text-[clamp(2rem,5vw,3.2rem)] font-extrabold">Esta página no existe</h1>
      <p className="max-w-md text-lg text-apagado">Quizá el enlace está mal escrito o la página se movió.</p>
      <Link href="/" className="boton mt-2">
        Volver al inicio
      </Link>
    </div>
  );
}
