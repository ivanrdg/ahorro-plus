import { cache } from "react";
import { CheckCircle2 } from "lucide-react";
import { leccionesCompletadas } from "@/lib/servidor/consultas";
import { usuarioOpcional } from "@/lib/servidor/usuario";

const completadas = cache(async (): Promise<string[]> => {
  const usuario = await usuarioOpcional();
  return usuario ? leccionesCompletadas(usuario.id) : [];
});

/** «Completada», solo si hay sesión y la lección está guardada. Va dentro de <Suspense>. */
export default async function EstadoLeccion({ id }: { id: string }) {
  if (!(await completadas()).includes(id)) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-ingreso">
      <CheckCircle2 aria-hidden className="size-4" /> Completada
    </span>
  );
}
