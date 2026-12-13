import { obtenerLeccion } from "@/lib/datos/lecciones";
import { json, respuestaPreflight } from "@/lib/cors";

export function OPTIONS(request: Request) {
  return respuestaPreflight(request);
}

/** GET /api/lecciones/:id/preguntas — preguntas de una lección (las usa Ahorro+ Live). */
export async function GET(request: Request, ctx: RouteContext<"/api/lecciones/[id]/preguntas">) {
  const { id } = await ctx.params;
  const leccion = obtenerLeccion(id);
  if (!leccion) {
    return json(request, { error: "Lección no encontrada" }, { status: 404 });
  }
  return json(request, { leccion: { id: leccion.id, titulo: leccion.titulo }, preguntas: leccion.preguntas });
}
