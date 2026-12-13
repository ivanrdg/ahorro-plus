/**
 * Categorías fijas. Cada gasto es «necesidad» o «gusto» para comparar el mes
 * con la regla 50/30/20 sin preguntarle eso a la persona en cada registro.
 */
export type Grupo = "necesidad" | "gusto";

export type Categoria = {
  id: string;
  nombre: string;
  tipo: "gasto" | "ingreso";
  grupo?: Grupo;
  ejemplo: string;
};

export const CATEGORIAS_GASTO: Categoria[] = [
  { id: "comida", nombre: "Comida", tipo: "gasto", grupo: "necesidad", ejemplo: "mercado, menú" },
  { id: "transporte", nombre: "Transporte", tipo: "gasto", grupo: "necesidad", ejemplo: "pasajes, taxi, gasolina" },
  { id: "vivienda", nombre: "Vivienda", tipo: "gasto", grupo: "necesidad", ejemplo: "alquiler, mantenimiento" },
  { id: "servicios", nombre: "Servicios", tipo: "gasto", grupo: "necesidad", ejemplo: "luz, agua, internet, celular" },
  { id: "salud", nombre: "Salud", tipo: "gasto", grupo: "necesidad", ejemplo: "farmacia, consultas" },
  { id: "educacion", nombre: "Educación", tipo: "gasto", grupo: "necesidad", ejemplo: "pensión, útiles, cursos" },
  { id: "deudas", nombre: "Deudas", tipo: "gasto", grupo: "necesidad", ejemplo: "cuotas, préstamos" },
  { id: "salidas", nombre: "Salidas", tipo: "gasto", grupo: "gusto", ejemplo: "restaurantes, cine, juntas" },
  { id: "compras", nombre: "Compras", tipo: "gasto", grupo: "gusto", ejemplo: "ropa, tecnología" },
  { id: "suscripciones", nombre: "Suscripciones", tipo: "gasto", grupo: "gusto", ejemplo: "streaming, apps" },
  { id: "otros-gastos", nombre: "Otros gastos", tipo: "gasto", grupo: "gusto", ejemplo: "lo que no entra arriba" },
];

export const CATEGORIAS_INGRESO: Categoria[] = [
  { id: "sueldo", nombre: "Sueldo", tipo: "ingreso", ejemplo: "pago mensual o quincenal" },
  { id: "extras", nombre: "Trabajos extra", tipo: "ingreso", ejemplo: "cachuelos, horas extra" },
  { id: "propinas", nombre: "Propinas y regalos", tipo: "ingreso", ejemplo: "lo que te dieron" },
  { id: "otros-ingresos", nombre: "Otros ingresos", tipo: "ingreso", ejemplo: "ventas, devoluciones" },
];

const TODAS = new Map([...CATEGORIAS_GASTO, ...CATEGORIAS_INGRESO].map((c) => [c.id, c]));

export function categoria(id: string): Categoria | undefined {
  return TODAS.get(id);
}

export function nombreCategoria(id: string) {
  if (id === "transferencia") return "Transferencia";
  return TODAS.get(id)?.nombre ?? "Sin categoría";
}

export function esCategoriaValida(id: string, tipo: "gasto" | "ingreso") {
  return TODAS.get(id)?.tipo === tipo;
}

export const TIPOS_CUENTA = {
  efectivo: { nombre: "Efectivo", ejemplo: "lo que llevas en la billetera" },
  billetera: { nombre: "Billetera digital", ejemplo: "Yape, Plin" },
  banco: { nombre: "Cuenta de banco", ejemplo: "ahorros o sueldo" },
  tarjeta: { nombre: "Tarjeta de crédito", ejemplo: "lo que debes se ve en negativo" },
} as const;

export type TipoCuenta = keyof typeof TIPOS_CUENTA;
