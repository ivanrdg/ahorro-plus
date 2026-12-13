"use client";

import { useActionState, useRef, useTransition } from "react";
import { useRegistro } from "@/context/RegistroContext";
import { INICIAL, type Resultado } from "@/lib/validacion";

/**
 * Formulario conectado a una Server Action: guarda el estado (errores, mensaje),
 * avisa cuando sale bien y limpia el formulario. Si hay errores, lo escrito se queda.
 */
export function useAccion(accion: (previo: Resultado, datos: FormData) => Promise<Resultado>, alTerminar?: () => void) {
  const { avisar } = useRegistro();
  const formulario = useRef<HTMLFormElement>(null);
  const [, iniciar] = useTransition();
  const [estado, despachar, pendiente] = useActionState(async (previo: Resultado, datos: FormData) => {
    const r = await accion(previo, datos);
    if (r.ok) {
      avisar(r.mensaje);
      formulario.current?.reset();
      alTerminar?.();
    }
    return r;
  }, INICIAL);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    iniciar(() => despachar(datos));
  }

  return { estado, errores: estado.errores ?? {}, pendiente, formulario, onSubmit };
}
