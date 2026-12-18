import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk en cada petición. La protección real está en la capa de datos
 * (`usuarioActual` y `usuarioOpcional` en lib/servidor/usuario.ts): cada página,
 * Server Action y ruta que lee datos privados pide la sesión ahí.
 * Aquí solo se manda a /entrar antes de pintar nada si alguien sin sesión abre /app.
 */
export default clerkMiddleware(
  async (auth, request) => {
    const { pathname } = request.nextUrl;
    if (pathname === "/app" || pathname.startsWith("/app/")) await auth.protect();
  },
  { signInUrl: "/entrar", signUpUrl: "/registro" },
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    // Proxy automático de Clerk en producción (*.vercel.app): sirve sus scripts
    // .js desde /__clerk, que la regla de arriba excluye por la extensión.
    "/__clerk/(.*)",
  ],
};
