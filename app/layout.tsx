import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkEs } from "@/lib/clerkEs";
import "@fontsource-variable/geist";
import { TemaProvider, scriptTema } from "@/context/TemaContext";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Ahorro+ · Tu plata, en orden", template: "%s · Ahorro+" },
  description:
    "Registra tus gastos en tus cuentas, ponte presupuestos y metas, y aprende finanzas con datos reales del BCRP.",
};

/** Clerk toma los colores del tema de Ahorro+, así el login no parece de otra app. */
const apariencia = {
  variables: {
    colorPrimary: "var(--color-primario)",
    colorPrimaryForeground: "var(--color-fondo)",
    colorBackground: "var(--color-superficie)",
    colorForeground: "var(--color-tinta)",
    colorMutedForeground: "var(--color-apagado)",
    colorInput: "var(--color-fondo)",
    colorInputForeground: "var(--color-tinta)",
    colorBorder: "var(--color-linea)",
    colorDanger: "var(--color-gasto)",
    colorRing: "var(--color-acento)",
    colorNeutral: "var(--color-tinta)",
    fontFamily: "var(--font-sans)",
    borderRadius: "0.5rem",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-acento focus:px-4 focus:py-2 focus:font-semibold focus:text-[#121212]"
        >
          Saltar al contenido
        </a>
        <ClerkProvider
          localization={clerkEs}
          appearance={apariencia}
          signInUrl="/entrar"
          signUpUrl="/registro"
          signInFallbackRedirectUrl="/app"
          signUpFallbackRedirectUrl="/app"
          afterSignOutUrl="/"
        >
          <TemaProvider>{children}</TemaProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
