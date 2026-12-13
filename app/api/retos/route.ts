import { desc, eq } from "drizzle-orm";
import { obtenerDb } from "@/db";
import { resultadosReto, retos } from "@/db/schema";
import { obtenerLeccion } from "@/lib/datos/lecciones";
import { json, respuestaPreflight } from "@/lib/cors";

type ResultadoEntrada = { apodo: string; puntaje: number; puesto: number };
type RetoEntrada = { codigo: string; leccionId: string; resultados: ResultadoEntrada[] };

export function OPTIONS(request: Request) {
  return respuestaPreflight(request);
}

/** GET /api/retos — últimos retos jugados con su podio. */
export async function GET(request: Request) {
  const db = obtenerDb();
  if (!db) return json(request, { retos: [], aviso: "Base de datos sin configurar" });

  const filas = await db
    .select({
      id: retos.id,
      codigo: retos.codigo,
      leccionId: retos.leccionId,
      jugadoEn: retos.jugadoEn,
      apodo: resultadosReto.apodo,
      puntaje: resultadosReto.puntaje,
      puesto: resultadosReto.puesto,
    })
    .from(retos)
    .leftJoin(resultadosReto, eq(resultadosReto.retoId, retos.id))
    .orderBy(desc(retos.jugadoEn))
    .limit(60);

  return json(request, { retos: filas });
}

function validar(cuerpo: unknown): RetoEntrada | string {
  if (typeof cuerpo !== "object" || cuerpo === null) return "Cuerpo inválido";
  const c = cuerpo as Partial<RetoEntrada>;
  if (typeof c.codigo !== "string" || c.codigo.length < 4) return "Código de sala inválido";
  if (typeof c.leccionId !== "string" || !obtenerLeccion(c.leccionId)) return "Lección inválida";
  if (!Array.isArray(c.resultados) || c.resultados.length === 0) return "Faltan resultados";
  for (const r of c.resultados) {
    if (typeof r?.apodo !== "string" || !r.apodo.trim()) return "Apodo inválido";
    if (!Number.isInteger(r.puntaje) || !Number.isInteger(r.puesto)) return "Puntaje o puesto inválido";
  }
  return c as RetoEntrada;
}

/** POST /api/retos — guarda un reto terminado (lo llama el servidor de Live). */
export async function POST(request: Request) {
  const db = obtenerDb();
  if (!db) return json(request, { error: "Base de datos sin configurar" }, { status: 503 });

  const entrada = validar(await request.json().catch(() => null));
  if (typeof entrada === "string") return json(request, { error: entrada }, { status: 400 });

  const [reto] = await db
    .insert(retos)
    .values({ codigo: entrada.codigo, leccionId: entrada.leccionId })
    .returning({ id: retos.id });

  await db.insert(resultadosReto).values(
    entrada.resultados.map((r) => ({ retoId: reto.id, apodo: r.apodo.trim(), puntaje: r.puntaje, puesto: r.puesto })),
  );

  return json(request, { id: reto.id }, { status: 201 });
}
