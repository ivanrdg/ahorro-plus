import { lecciones } from "@/lib/datos/lecciones";
import { json, respuestaPreflight } from "@/lib/cors";

export function OPTIONS(request: Request) {
  return respuestaPreflight(request);
}

/** GET /api/lecciones — lista de lecciones (sin preguntas). */
export function GET(request: Request) {
  const lista = lecciones.map(({ id, orden, titulo, resumen, minutos }) => ({
    id,
    orden,
    titulo,
    resumen,
    minutos,
    totalPreguntas: lecciones.find((l) => l.id === id)!.preguntas.length,
  }));
  return json(request, lista);
}
