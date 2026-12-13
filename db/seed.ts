/**
 * Carga las lecciones y preguntas de lib/datos/lecciones.ts en Neon.
 * Uso: bun run db:seed  (después de bun run db:push)
 */
import { lecciones as contenido } from "../lib/datos/lecciones";
import { obtenerDb } from "./index";
import { lecciones, preguntas } from "./schema";

async function main() {
  const db = obtenerDb();
  if (!db) throw new Error("Configura DATABASE_URL en .env.local");

  for (const l of contenido) {
    await db
      .insert(lecciones)
      .values({ id: l.id, orden: l.orden, titulo: l.titulo, resumen: l.resumen })
      .onConflictDoUpdate({
        target: lecciones.id,
        set: { orden: l.orden, titulo: l.titulo, resumen: l.resumen },
      });

    for (const p of l.preguntas) {
      await db
        .insert(preguntas)
        .values({ ...p, leccionId: l.id })
        .onConflictDoUpdate({
          target: preguntas.id,
          set: { enunciado: p.enunciado, opciones: p.opciones, correcta: p.correcta, explicacion: p.explicacion },
        });
    }
  }
  console.log(`Listo: ${contenido.length} lecciones cargadas.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
