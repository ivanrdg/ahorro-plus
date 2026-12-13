/**
 * CORS para la API de Ahorro+. Solo acepta el origen de Ahorro+ Live
 * (variable LIVE_ORIGIN) y, en desarrollo, localhost:5173 (vite) y 4173 (vite preview).
 */
const origenesPermitidos = [
  process.env.LIVE_ORIGIN,
  process.env.NODE_ENV !== "production" ? "http://localhost:5173" : undefined,
  process.env.NODE_ENV !== "production" ? "http://localhost:4173" : undefined,
].filter(Boolean) as string[];

export function encabezadosCors(origen: string | null): HeadersInit {
  if (!origen || !origenesPermitidos.includes(origen)) return {};
  return {
    "Access-Control-Allow-Origin": origen,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
}

export function respuestaPreflight(request: Request) {
  return new Response(null, {
    status: 204,
    headers: encabezadosCors(request.headers.get("origin")),
  });
}

export function json(request: Request, cuerpo: unknown, init: ResponseInit = {}) {
  return Response.json(cuerpo, {
    ...init,
    headers: { ...encabezadosCors(request.headers.get("origin")), ...init.headers },
  });
}
