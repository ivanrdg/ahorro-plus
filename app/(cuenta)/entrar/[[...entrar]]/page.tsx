import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <Suspense fallback={<p className="text-apagado">Cargando…</p>}>
      <SignIn />
    </Suspense>
  );
}
