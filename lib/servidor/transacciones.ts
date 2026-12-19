import "server-only";

import { eq } from "drizzle-orm";
import { obtenerDbTransaccional } from "@/db";
import { usuarios } from "@/db/schema";

type BaseTransaccional =
  ReturnType<typeof obtenerDbTransaccional>["base"];

export type TransaccionFinanciera =
  Parameters<Parameters<BaseTransaccional["transaction"]>[0]>[0];

export async function transaccionFinanciera<T>(
  usuarioId: string,
  operacion: (tx: TransaccionFinanciera) => Promise<T>
): Promise<T> {
  const { base, cerrar } = obtenerDbTransaccional();

  try {
    return await base.transaction(
      async (tx) => {
        const [usuario] = await tx
          .select({ id: usuarios.id })
          .from(usuarios)
          .where(eq(usuarios.id, usuarioId))
          .for("update");

        if (!usuario) {
          throw new Error("El usuario no existe.");
        }

        return operacion(tx);
      },
      { isolationLevel: "read committed" }
    );
  } finally {
    await cerrar();
  }
}