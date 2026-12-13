import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Rutas de la versión anterior, que ahora viven dentro de la app.
  async redirects() {
    return [
      { source: "/dinero", destination: "/app/movimientos", permanent: true },
      { source: "/progreso", destination: "/app/lecciones", permanent: true },
    ];
  },
};

export default nextConfig;
