import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Registro() {
  return (
    <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
      <SignUp />
    </Suspense>
  );
}
