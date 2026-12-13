# Ahorro+ · Next.js

Tu plata en orden, en soles. Ahorro+ tiene dos partes:

- **Sitio público** (`/`, `/aprender`, `/tipo-cambio`): landing, 6 lecciones de finanzas con quiz (fuentes SBS y BCRP), tipo de cambio en vivo e inflación real del BCRP.
- **Tu cuenta** (`/app`, con login de Clerk): cuentas (efectivo, billetera, banco, tarjeta), movimientos en soles o dólares, presupuestos por categoría, metas de ahorro, resumen con gráficos y observaciones del mes, calculadoras (crédito con TCEA, ahorro, inflación, convertidor) y progreso de lecciones.

Curso: Desarrollo Web Full Stack Frontend · Universidad Autónoma del Perú · Grupo 01.

## Tecnologías
Next.js 16 (App Router, Cache Components, Server Actions, `proxy.ts`) · React 19 · Tailwind CSS 4 · Clerk · Drizzle ORM + Neon (Postgres) · Bun

## Rutas
| Ruta | Qué es |
|---|---|
| `/` | Landing |
| `/aprender`, `/aprender/[id]` | Lecciones y quiz |
| `/tipo-cambio` | Tipo de cambio (ExchangeRate-API) |
| `/entrar`, `/registro` | Login y registro (Clerk) |
| `/app` | Resumen del mes: saldo, ingresos/gastos, curva de gasto, observaciones, 50/30/20 |
| `/app/movimientos` | Lista con filtros, edición y descarga en CSV |
| `/app/cuentas` | Cuentas y saldos |
| `/app/presupuestos` | Límite por categoría con alertas al 80 % y 100 % |
| `/app/metas` | Metas con aportes, retiros y plan mensual |
| `/app/herramientas` | Calculadoras |
| `/app/lecciones` | Progreso de lecciones y retos en vivo |

## Local
```bash
bun install
cp .env.example .env.local   # completa las variables
bun run db:push              # crea las tablas en Neon
bun run db:seed              # carga lecciones y preguntas
bun dev
```
Abre http://localhost:3000.

### Variables de entorno
| Variable | Para qué |
|---|---|
| `EXCHANGE_RATE_API_KEY` | Tipo de cambio |
| `DATABASE_URL` | Neon |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Login |
| `LIVE_ORIGIN` | URL de Ahorro+ Live (CORS y enlace «Retar a mis amigos») |

Nunca subas `.env.local` al repositorio.

## Scripts
| Comando | Qué hace |
|---|---|
| `bun dev` | Servidor de desarrollo |
| `bun run build` | Build de producción |
| `bun run lint` | ESLint |
| `bun run test` | Pruebas de cálculos y finanzas (`lib/*.test.ts`) |

## Arquitectura
- `app/(sitio)`, `app/(cuenta)`, `app/(app)`: grupos de rutas con su propio layout.
- `proxy.ts`: protege `/app/*` con Clerk.
- `lib/servidor/`: capa de datos (`usuario.ts`, `consultas.ts`) y Server Actions (`acciones.ts`). Cada acción valida y comprueba que el dato sea del usuario.
- `lib/finanzas.ts`, `lib/calculos.ts`: lógica pura y probada (totales, presupuestos, observaciones, método francés, TCEA).
- Estado compartido con **Context API**: `context/TemaContext.tsx` (modo claro/oscuro, guardado en el navegador y sin destello al cargar) y `context/RegistroContext.tsx` + `hooks/useAccion.ts` (registro rápido desde cualquier pantalla y avisos). Los datos del usuario no van en Context: viven en Neon y los leen los Server Components.
- Las observaciones del mes se generan con reglas (presupuestos, proyección, comparación con el mes anterior, inflación), no con IA.

## Datos externos
| Fuente | Para qué | Archivo |
|---|---|---|
| ExchangeRate-API | Tipo de cambio, convertidor y movimientos en dólares | `lib/economia.ts` |
| BCRPData (API del BCRP) | Inflación 12 meses y tasa de referencia | `lib/economia.ts` |
| SBS y BCRP (materiales educativos) | Contenido de las lecciones | `lib/datos/lecciones.ts` |

## API propia
| Ruta | Uso |
|---|---|
| `GET /api/lecciones` | Lista de lecciones |
| `GET /api/lecciones/:id/preguntas` | Preguntas de una lección (las usa Ahorro+ Live) |
| `GET/POST /api/retos` | Retos en vivo guardados |

## Errores y estados de carga
- Cada pantalla con datos tiene su `Suspense` con un esqueleto mientras carga; `/tipo-cambio` tiene `loading.tsx`.
- `/tipo-cambio/error.tsx`: si ExchangeRate-API no responde, lo explica y deja reintentar.
- BCRPData a veces responde HTML en vez de JSON: se reintenta hasta 6 veces con timeout de 5 s, y si igual falla la landing muestra el texto sin la cifra en vez de romperse.
- `app/(app)/app/error.tsx`: si la base de datos no responde, la app privada mantiene la barra lateral y ofrece reintentar. `app/error.tsx` cubre el resto y `app/not-found.tsx` las rutas que no existen.
- Las rutas funcionan al refrescar: Next.js resuelve cada URL en el servidor (no hace falta configurar redirecciones en Vercel).

## Por qué Next.js y no React Router
La presentación de la EF pide React Router, pero el resultado de aprendizaje de la sesión 8 pide «una aplicación frontend completa con Next.js». Next.js sigue siendo React (componentes, `useState`, `useEffect`, Context) y su App Router cumple el papel de React Router con rutas por carpetas, rutas dinámicas (`/aprender/[id]`), layouts anidados y 404.

## Rendimiento (Lighthouse móvil, build local, visita con sesión de Clerk ya iniciada, 13/12/2026)
| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 |
| `/tipo-cambio` | 100 | 100 | 100 | 100 |
| `/aprender` | 100 | 100 | 100 | 100 |
| `/aprender/ahorro` | 100 | 100 | 100 | 100 |

Con las claves de desarrollo de Clerk, la primera visita pasa por una redirección extra (`dev-browser-missing`) que baja el rendimiento a 77–84; con las claves de producción esa redirección no existe. Repetir la medición sobre la URL de Vercel para la entrega.

## Despliegue
- **Vercel**: _pendiente_. Variables de entorno de la tabla de arriba, con la instancia de producción de Clerk.
- **Repositorio**: _pendiente (GitHub)_.

## Integrantes
Grupo 01: _completar_.
