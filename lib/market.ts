import { cacheLife } from "next/cache";

export type MarketIndicator = {
  id: string;
  label: string;
  valueText: string;
  referenceDate: string;
};

export type AssetQuote = {
  ticker: string;
  name: string;
  priceCents: number;
  changePercent: number | null;
};

export type QuotesResult = {
  quotes: Record<string, AssetQuote>;
  tokenConfigured: boolean;
  error: string | null;
};

type BcbSeriesEntry = {
  data: string;
  valor: string;
};

async function fetchBcbLatest(seriesCode: number): Promise<BcbSeriesEntry | null> {
  try {
    const response = await fetch(
      `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${seriesCode}/dados/ultimos/1?formato=json`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!response.ok) return null;
    const json = (await response.json()) as BcbSeriesEntry[];
    return Array.isArray(json) && json.length > 0 ? json[0] : null;
  } catch {
    return null;
  }
}

function formatBcbPercent(rawValue: string | undefined, suffix: string): string {
  if (!rawValue) return "Indisponível";
  const parsed = Number(rawValue.replace(",", "."));
  if (!Number.isFinite(parsed)) return "Indisponível";
  return `${parsed.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${suffix}`;
}

function formatBcbCurrency(rawValue: string | undefined): string {
  if (!rawValue) return "Indisponível";
  const parsed = Number(rawValue.replace(",", "."));
  if (!Number.isFinite(parsed)) return "Indisponível";
  return parsed.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export async function getBcbIndicators(): Promise<MarketIndicator[]> {
  "use cache";
  cacheLife("minutes");

  const [selic, cdi, dolar, ipca] = await Promise.all([
    fetchBcbLatest(432),
    fetchBcbLatest(4389),
    fetchBcbLatest(1),
    fetchBcbLatest(433),
  ]);

  return [
    {
      id: "selic",
      label: "Selic Meta",
      valueText: formatBcbPercent(selic?.valor, "% a.a."),
      referenceDate: selic?.data ?? "Sem referência",
    },
    {
      id: "cdi",
      label: "CDI anualizado",
      valueText: formatBcbPercent(cdi?.valor, "% a.a."),
      referenceDate: cdi?.data ?? "Sem referência",
    },
    {
      id: "dolar",
      label: "Dólar PTAX",
      valueText: formatBcbCurrency(dolar?.valor),
      referenceDate: dolar?.data ?? "Sem referência",
    },
    {
      id: "ipca",
      label: "IPCA mensal",
      valueText: formatBcbPercent(ipca?.valor, "%"),
      referenceDate: ipca?.data ?? "Sem referência",
    },
  ];
}

type BrapiQuoteResult = {
  symbol?: string;
  shortName?: string;
  longName?: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
};

type BrapiResponse = {
  results?: BrapiQuoteResult[];
};

async function fetchBrapiQuotesCached(joinedTickers: string, token: string): Promise<QuotesResult> {
  "use cache";
  cacheLife("minutes");

  try {
    const response = await fetch(
      `https://brapi.dev/api/quote/${encodeURIComponent(joinedTickers)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(6000),
      }
    );

    if (!response.ok) {
      return {
        quotes: {},
        tokenConfigured: true,
        error: "Não foi possível consultar as cotações no momento.",
      };
    }

    const json = (await response.json()) as BrapiResponse;
    const quotes: Record<string, AssetQuote> = {};

    for (const item of json.results ?? []) {
      const symbol = item.symbol?.trim().toUpperCase();
      if (!symbol || typeof item.regularMarketPrice !== "number") continue;

      quotes[symbol] = {
        ticker: symbol,
        name: item.shortName ?? item.longName ?? symbol,
        priceCents: Math.round(item.regularMarketPrice * 100),
        changePercent:
          typeof item.regularMarketChangePercent === "number"
            ? item.regularMarketChangePercent
            : null,
      };
    }

    return {
      quotes,
      tokenConfigured: true,
      error: null,
    };
  } catch {
    return {
      quotes: {},
      tokenConfigured: true,
      error: "Tempo limite ao consultar cotações na brapi.",
    };
  }
}

export async function getBrapiQuotes(tickers: string[]): Promise<QuotesResult> {
  const cleanTickers = Array.from(
    new Set(
      tickers
        .map((t) => t.trim().toUpperCase())
        .filter((t) => /^[A-Z0-9.]{1,12}$/.test(t))
    )
  ).sort();

  if (cleanTickers.length === 0) {
    return {
      quotes: {},
      tokenConfigured: Boolean(process.env.BRAPI_TOKEN),
      error: null,
    };
  }

  const token = process.env.BRAPI_TOKEN;
  if (!token) {
    return {
      quotes: {},
      tokenConfigured: false,
      error: "Configure a variável BRAPI_TOKEN no servidor para consultar cotações.",
    };
  }

  return fetchBrapiQuotesCached(cleanTickers.join(","), token);
}
