import { cacheLife } from "next/cache";

/* ---------- Tipo de cambio · ExchangeRate-API (v6) ---------- */

export type TipoDeCambio = {
  base: string;
  tasas: Record<string, number>;
  actualizado: string;
};

type RespuestaExchangeRate =
  | {
      result: "success";
      base_code: string;
      time_last_update_utc: string;
      conversion_rates: Record<string, number>;
    }
  | { result: "error"; "error-type": string };

/**
 * Pide las tasas a ExchangeRate-API. Lanza un error si falta la clave o la API
 * responde con error: así no se guarda en caché una respuesta fallida.
 */
export async function obtenerTipoDeCambio(base = "USD"): Promise<TipoDeCambio> {
  "use cache";
  cacheLife("hours");

  const clave = process.env.EXCHANGE_RATE_API_KEY;
  if (!clave) {
    throw new Error("Falta EXCHANGE_RATE_API_KEY en .env.local");
  }

  const res = await fetch(`https://v6.exchangerate-api.com/v6/${clave}/latest/${base}`);
  if (!res.ok) {
    throw new Error(`ExchangeRate-API respondió ${res.status}`);
  }

  const datos = (await res.json()) as RespuestaExchangeRate;
  if (datos.result !== "success") {
    throw new Error(`ExchangeRate-API: ${datos["error-type"]}`);
  }

  return {
    base: datos.base_code,
    tasas: datos.conversion_rates,
    actualizado: datos.time_last_update_utc,
  };
}

/* ---------- Indicadores del BCRP · API de BCRPData ---------- */

// Códigos de series mensuales de BCRPData.
// Verifícalos en https://estadisticas.bcrp.gob.pe/estadisticas/series/ si cambian.
export const SERIES_BCRP = {
  inflacion12m: "PN01273PM", // IPC Lima Metropolitana, variación % 12 meses
  tasaReferencia: "PD04722MM", // Tasa de referencia de la política monetaria (%)
} as const;

type RespuestaBcrp = {
  config: { title: string; series: { name: string }[] };
  periods: { name: string; values: string[] }[];
};

export type IndicadorBcrp = {
  valor: number;
  periodo: string;
  serie: string;
};

export type IndicadoresBcrp = {
  inflacion12m: IndicadorBcrp | null;
  tasaReferencia: IndicadorBcrp | null;
};

function ultimoValor(datos: RespuestaBcrp, indice: number): IndicadorBcrp | null {
  if (indice < 0) return null;
  for (let i = datos.periods.length - 1; i >= 0; i--) {
    const crudo = datos.periods[i].values[indice];
    const valor = Number.parseFloat(crudo);
    if (Number.isFinite(valor)) {
      return {
        valor,
        periodo: datos.periods[i].name,
        serie: datos.config.series[indice]?.name ?? "",
      };
    }
  }
  return null;
}

/**
 * BCRPData tiene un filtro anti-bots que, más o menos la mitad de las veces,
 * responde una página HTML en vez del JSON. Además, cuando sí manda JSON, a veces
 * le pega detrás un aviso HTML de PHP. Por eso se reintenta y se corta en el primer "<".
 */
async function pedirBcrp(url: string, intentos = 6): Promise<RespuestaBcrp> {
  let ultimoError: unknown;
  for (let i = 0; i < intentos; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) throw new Error(`BCRPData respondió ${res.status}`);
      const texto = await res.text();
      const corte = texto.indexOf("<");
      return JSON.parse(corte === -1 ? texto : texto.slice(0, corte)) as RespuestaBcrp;
    } catch (error) {
      ultimoError = error;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error("BCRPData no respondió con datos válidos", { cause: ultimoError });
}

export async function obtenerIndicadoresBcrp(): Promise<IndicadoresBcrp> {
  "use cache";
  cacheLife("hours");

  const hoy = new Date();
  const desde = `${hoy.getFullYear() - 1}-${hoy.getMonth() + 1}`;
  const hasta = `${hoy.getFullYear()}-${hoy.getMonth() + 1}`;
  const codigos = `${SERIES_BCRP.inflacion12m}-${SERIES_BCRP.tasaReferencia}`;
  const url = `https://estadisticas.bcrp.gob.pe/estadisticas/series/api/${codigos}/json/${desde}/${hasta}/esp`;

  const datos = await pedirBcrp(url);

  // El BCRP no respeta el orden en que se piden las series: se ubican por nombre.
  const nombres = datos.config.series.map((s) => s.name.toLowerCase());
  return {
    inflacion12m: ultimoValor(datos, nombres.findIndex((n) => n.includes("ipc") || n.includes("precios"))),
    tasaReferencia: ultimoValor(datos, nombres.findIndex((n) => n.includes("referencia"))),
  };
}
