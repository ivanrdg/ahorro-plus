import { neon, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { drizzle as drizzleTransaccional } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

/** Conexión HTTP para consultas habituales. */
export function obtenerDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;

  return drizzle(neon(url), { schema });
}

/** Conexión para operaciones financieras transaccionales. */
export function obtenerDbTransaccional() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error("Falta DATABASE_URL en .env.local");
  }

  const pool = new Pool({ connectionString: url });

  return {
    base: drizzleTransaccional(pool, { schema }),
    cerrar: () => pool.end(),
  };
}