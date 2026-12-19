import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const usuarios = pgTable("usuarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: text("clerk_id").unique(),
  nombre: text("nombre").notNull(),
  creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
});

export const lecciones = pgTable("lecciones", {
  id: text("id").primaryKey(),
  orden: integer("orden").notNull(),
  titulo: text("titulo").notNull(),
  resumen: text("resumen").notNull(),
});

export const preguntas = pgTable("preguntas", {
  id: text("id").primaryKey(),
  leccionId: text("leccion_id")
    .notNull()
    .references(() => lecciones.id),
  enunciado: text("enunciado").notNull(),
  opciones: jsonb("opciones").$type<string[]>().notNull(),
  correcta: integer("correcta").notNull(),
  explicacion: text("explicacion").notNull(),
});

export const progreso = pgTable(
  "progreso",
  {
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    leccionId: text("leccion_id")
      .notNull()
      .references(() => lecciones.id),
    completadaEn: timestamp("completada_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.usuarioId, t.leccionId] })],
);

export const tipoCuenta = pgEnum("tipo_cuenta", ["efectivo", "billetera", "banco", "tarjeta"]);

/** Dónde está la plata: efectivo, Yape/Plin, cuenta de banco o tarjeta de crédito. */
export const cuentas = pgTable(
  "cuentas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    nombre: text("nombre").notNull(),
    tipo: tipoCuenta("tipo").notNull(),
    saldoInicial: numeric("saldo_inicial", { precision: 12, scale: 2 }).default("0").notNull(),
    limiteCredito: numeric("limite_credito", {
      precision: 12,
      scale: 2,
    }),
    archivada: boolean("archivada").default(false).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("cuentas_usuario_idx").on(t.usuarioId)],
);

export const tipoMovimiento = pgEnum("tipo_movimiento", ["ingreso", "gasto", "transferencia"]);

/**
 * Cada movimiento se guarda en soles (monto). Si se registró en dólares, también
 * se guarda el monto original y la moneda, con el tipo de cambio de ese día.
 */
export const movimientos = pgTable(
  "movimientos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    cuentaId: uuid("cuenta_id")
      .notNull()
      .references(() => cuentas.id, { onDelete: "cascade" }),
    cuentaDestinoId: uuid("cuenta_destino_id").references(() => cuentas.id, { onDelete: "cascade" }),
    tipo: tipoMovimiento("tipo").notNull(),
    categoria: text("categoria").notNull(),
    descripcion: text("descripcion").notNull(),
    monto: numeric("monto", { precision: 12, scale: 2 }).notNull(),
    moneda: text("moneda").default("PEN").notNull(),
    montoOriginal: numeric("monto_original", { precision: 12, scale: 2 }),
    fecha: date("fecha").notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("movimientos_usuario_fecha_idx").on(t.usuarioId, t.fecha)],
);

/** Límite mensual por categoría de gasto. */
export const presupuestos = pgTable(
  "presupuestos",
  {
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    categoria: text("categoria").notNull(),
    limite: numeric("limite", { precision: 12, scale: 2 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.usuarioId, t.categoria] })],
);

export const metas = pgTable(
  "metas",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, {
        onDelete: "cascade",
      }),

    nombre: text("nombre").notNull(),

    objetivo: numeric("objetivo", {
      precision: 12,
      scale: 2,
    }).notNull(),

    fechaLimite: date("fecha_limite"),

    archivada: boolean("archivada")
      .default(false)
      .notNull(),

    creadoEn: timestamp("creado_en", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (t) => [
    index("metas_usuario_idx").on(t.usuarioId),
  ],
);

/** Reservas y liberaciones de dinero para una meta. */
export const aportes = pgTable(
  "aportes",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    metaId: uuid("meta_id")
      .notNull()
      .references(() => metas.id, {
        onDelete: "cascade",
      }),

    cuentaId: uuid("cuenta_id")
      .references(() => cuentas.id, {
        onDelete: "restrict",
      }),

    monto: numeric("monto", {
      precision: 12,
      scale: 2,
    }).notNull(),

    fecha: date("fecha").notNull(),

    creadoEn: timestamp("creado_en", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (t) => [
    index("aportes_meta_idx").on(t.metaId),
    index("aportes_cuenta_idx").on(t.cuentaId),
  ],
);

export const retos = pgTable("retos", {
  id: uuid("id").primaryKey().defaultRandom(),
  codigo: text("codigo").notNull(),
  leccionId: text("leccion_id")
    .notNull()
    .references(() => lecciones.id),
  jugadoEn: timestamp("jugado_en", { withTimezone: true }).defaultNow().notNull(),
});

export const resultadosReto = pgTable("resultados_reto", {
  id: uuid("id").primaryKey().defaultRandom(),
  retoId: uuid("reto_id")
    .notNull()
    .references(() => retos.id),
  usuarioId: uuid("usuario_id").references(() => usuarios.id),
  apodo: text("apodo").notNull(),
  puntaje: integer("puntaje").notNull(),
  puesto: integer("puesto").notNull(),
});
