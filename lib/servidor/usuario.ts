import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { obtenerDb } from "@/db";
import { cuentas, usuarios } from "@/db/schema";

export type Usuario = { id: string; nombre: string };

/** La conexión a Neon; sin ella la app privada no puede funcionar. */
export function db() {
  const conexion = obtenerDb();
  if (!conexion) throw new Error("Falta DATABASE_URL en .env.local");
  return conexion;
}

/**
 * Capa de acceso a datos: el usuario de Clerk con su fila en Neon.
 * La primera vez que entra se crea su fila y una cuenta «Efectivo» para empezar.
 * `cache` evita repetir la consulta en una misma petición.
 */
export const usuarioActual = cache(async (): Promise<Usuario> => {
  const { userId } = await auth();
  if (!userId) redirect("/entrar");

  const base = db();
  const [existente] = await base
    .select({ id: usuarios.id, nombre: usuarios.nombre })
    .from(usuarios)
    .where(eq(usuarios.clerkId, userId));
  if (existente) return existente;

  const perfil = await currentUser();
  const nombre = perfil?.firstName || perfil?.username || "Ahorrista";
  const [nuevo] = await base
    .insert(usuarios)
    .values({ clerkId: userId, nombre })
    .onConflictDoUpdate({ target: usuarios.clerkId, set: { nombre } })
    .returning({ id: usuarios.id, nombre: usuarios.nombre });
  await base.insert(cuentas).values({ usuarioId: nuevo.id, nombre: "Efectivo", tipo: "efectivo" });
  return nuevo;
});

/** Para acciones y rutas: devuelve null en vez de redirigir. */
export async function usuarioOpcional(): Promise<Usuario | null> {
  const { userId } = await auth();
  if (!userId) return null;
  return usuarioActual();
}
