import Logo from "@/components/Logo";

const enlace = "underline decoration-linea underline-offset-4 transition-colors hover:text-tinta hover:decoration-acento";

export default function PiePagina() {
  return (
    <footer className="mt-28 border-t border-linea">
      <div className="contenedor grid gap-6 py-10 text-sm text-apagado sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <Logo className="size-7" />
        <p>Ahorro+ es un proyecto académico de educación financiera. No es asesoría financiera.</p>
        <p>
          Datos de{" "}
          <a className={enlace} href="https://estadisticas.bcrp.gob.pe/estadisticas/series/">
            BCRP
          </a>
          ,{" "}
          <a className={enlace} href="https://www.exchangerate-api.com">
            ExchangeRate-API
          </a>{" "}
          y{" "}
          <a className={enlace} href="https://www.sbs.gob.pe/educacion-financiera">
            SBS
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
