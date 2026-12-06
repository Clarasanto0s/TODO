"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Info, Plus, RefreshCw, Trash2, TrendingUp } from "lucide-react";
import type { MarketIndicator, QuotesResult } from "@/lib/market";
import { createClient } from "@/lib/supabase/client";
import { formatarMoeda, parseCents } from "../format";
import type { AtivoCarteira } from "../types";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import EmptyState from "./ui/EmptyState";
import Input from "./ui/Input";

type MarketViewProps = {
  userId: string;
  indicators: MarketIndicator[];
  initialAssets: AtivoCarteira[];
  initialQuotes: QuotesResult;
};

export default function MarketView({
  userId,
  indicators,
  initialAssets,
  initialQuotes,
}: MarketViewProps) {
  const [assets, setAssets] = useState<AtivoCarteira[]>(initialAssets);
  const [quotesResult, setQuotesResult] = useState<QuotesResult>(initialQuotes);

  const [ticker, setTicker] = useState("");
  const [quantity, setQuantity] = useState("");
  const [avgPrice, setAvgPrice] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  async function refreshQuotesForAssets(list: AtivoCarteira[]) {
    if (list.length === 0) return;
    setRefreshing(true);
    try {
      const tickers = list.map((a) => a.ticker).join(",");
      const response = await fetch(`/api/mercado/cotacoes?tickers=${encodeURIComponent(tickers)}`);
      if (response.ok) {
        const json = (await response.json()) as QuotesResult;
        setQuotesResult(json);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSaveAsset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setStatusMessage("");

    const cleanTicker = ticker.trim().toUpperCase();
    const qtyNumber = Number(quantity.trim().replace(",", "."));
    const avgPriceCents = parseCents(avgPrice);

    if (!/^[A-Z0-9.]{1,12}$/.test(cleanTicker)) {
      setFormError("Informe um ticker válido (ex: PETR4, VALE3, BOVA11).");
      return;
    }

    if (!Number.isFinite(qtyNumber) || qtyNumber <= 0) {
      setFormError("Informe uma quantidade maior que zero.");
      return;
    }

    if (!Number.isSafeInteger(avgPriceCents) || avgPriceCents <= 0) {
      setFormError("Informe um preço médio maior que zero (até 2 casas decimais).");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("carteira")
        .upsert(
          {
            user_id: userId,
            ticker: cleanTicker,
            quantidade: qtyNumber,
            preco_medio_centavos: avgPriceCents,
          },
          { onConflict: "user_id,ticker" }
        )
        .select("id, user_id, ticker, quantidade, preco_medio_centavos")
        .single();

      if (error || !data) {
        setFormError("Não foi possível salvar o ativo na carteira.");
        return;
      }

      const saved = data as AtivoCarteira;
      const updatedList = assets.some((a) => a.id === saved.id)
        ? assets.map((a) => (a.id === saved.id ? saved : a))
        : [...assets, saved].sort((a, b) => a.ticker.localeCompare(b.ticker));

      setAssets(updatedList);
      setTicker("");
      setQuantity("");
      setAvgPrice("");
      setStatusMessage("Ativo salvo na carteira.");
      await refreshQuotesForAssets(updatedList);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAsset(id: string) {
    setStatusMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("carteira").delete().eq("id", id);
    if (!error) {
      setAssets((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setStatusMessage("Ativo removido da carteira.");
    }
  }

  const portfolioSummary = useMemo(() => {
    let totalInvestedCents = 0;
    let totalCurrentCents = 0;
    let hasAllQuotes = assets.length > 0;

    for (const asset of assets) {
      const qty = Number(asset.quantidade);
      const invested = Math.round(qty * asset.preco_medio_centavos);
      totalInvestedCents += invested;

      const quote = quotesResult.quotes[asset.ticker];
      if (quote) {
        totalCurrentCents += Math.round(qty * quote.priceCents);
      } else {
        hasAllQuotes = false;
        totalCurrentCents += invested;
      }
    }

    const diffCents = totalCurrentCents - totalInvestedCents;
    const diffPercent =
      totalInvestedCents > 0 ? (diffCents / totalInvestedCents) * 100 : 0;

    return {
      totalInvestedCents,
      totalCurrentCents,
      diffCents,
      diffPercent,
      hasAllQuotes,
    };
  }, [assets, quotesResult]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Mercado financeiro
        </h1>
        <p className="mt-1 text-sm text-muted">
          Indicadores econômicos do Banco Central e acompanhamento da sua carteira.
        </p>
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-muted"
      >
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
        <p>
          Aviso: os índices e cotações exibidos podem apresentar atraso ou indisponibilidade temporária e não constituem recomendação de investimento.
        </p>
      </div>

      <section aria-label="Indicadores do Banco Central" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {indicators.map((indicator) => (
          <Card key={indicator.id}>
            <p className="text-xs font-medium text-muted">{indicator.label}</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-foreground">
              {indicator.valueText}
            </p>
            <p className="mt-2 text-xs text-muted">
              Ref.: {indicator.referenceDate}
            </p>
          </Card>
        ))}
      </section>

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-income/30 bg-income/10 px-4 py-3 text-sm font-medium text-income"
        >
          {statusMessage}
        </p>
      )}

      {quotesResult.error && assets.length > 0 && (
        <p
          role="status"
          className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs font-medium text-warning"
        >
          {quotesResult.error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h2 className="text-base font-semibold text-foreground">
            Adicionar ou atualizar ativo
          </h2>
          <p className="mt-1 text-sm text-muted">
            Informe ticker, quantidade e preço médio de compra.
          </p>

          <form onSubmit={handleSaveAsset} noValidate className="mt-5 flex flex-col gap-4">
            <Input
              label="Ticker"
              placeholder="Ex: PETR4"
              maxLength={12}
              value={ticker}
              onChange={(e) => {
                setTicker(e.target.value.toUpperCase());
                if (formError) setFormError("");
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Quantidade"
                type="text"
                inputMode="decimal"
                placeholder="10"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (formError) setFormError("");
                }}
              />
              <Input
                label="Preço médio (R$)"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={avgPrice}
                onChange={(e) => {
                  setAvgPrice(e.target.value);
                  if (formError) setFormError("");
                }}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-expense">
                {formError}
              </p>
            )}

            <Button type="submit" loading={saving}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Salvar ativo
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Carteira de ativos
              </h2>
              <p className="mt-1 text-sm text-muted">
                Valorização calculada a partir das cotações atuais.
              </p>
            </div>
            {assets.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                loading={refreshing}
                onClick={() => refreshQuotesForAssets(assets)}
              >
                <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                Atualizar cotações
              </Button>
            )}
          </div>

          {assets.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-background p-3">
                <p className="text-xs text-muted">Total investido</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                  {formatarMoeda(portfolioSummary.totalInvestedCents)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-background p-3">
                <p className="text-xs text-muted">Valor estimado</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                  {formatarMoeda(portfolioSummary.totalCurrentCents)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-background p-3">
                <p className="text-xs text-muted">Valorização</p>
                <p
                  className={`mt-1 text-base font-semibold tabular-nums ${
                    portfolioSummary.diffCents >= 0 ? "text-income" : "text-expense"
                  }`}
                >
                  {portfolioSummary.diffCents >= 0 ? "+" : ""}
                  {formatarMoeda(portfolioSummary.diffCents)} (
                  {portfolioSummary.diffPercent.toFixed(2).replace(".", ",")}%)
                </p>
              </div>
            </div>
          )}

          {assets.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Nenhum ativo na carteira"
              description="Cadastre seus ativos ao lado para acompanhar cotações e valorização."
            />
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {assets.map((asset) => {
                const qty = Number(asset.quantidade);
                const quote = quotesResult.quotes[asset.ticker];
                const investedCents = Math.round(qty * asset.preco_medio_centavos);
                const currentCents = quote
                  ? Math.round(qty * quote.priceCents)
                  : null;
                const gainCents =
                  currentCents !== null ? currentCents - investedCents : null;
                const gainPct =
                  quote && asset.preco_medio_centavos > 0
                    ? ((quote.priceCents - asset.preco_medio_centavos) /
                        asset.preco_medio_centavos) *
                      100
                    : null;

                return (
                  <li
                    key={asset.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {asset.ticker}
                        </span>
                        {quote && (
                          <span className="text-xs text-muted">{quote.name}</span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted tabular-nums">
                        Qtd: {qty} · PM: {formatarMoeda(asset.preco_medio_centavos)}
                        {quote
                          ? ` · Atual: ${formatarMoeda(quote.priceCents)}`
                          : " · Cotação indisponível"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      {gainCents !== null && gainPct !== null ? (
                        <Badge tone={gainCents >= 0 ? "income" : "expense"}>
                          <span className="tabular-nums font-semibold">
                            {gainCents >= 0 ? "+" : ""}
                            {formatarMoeda(gainCents)} ({gainPct.toFixed(2).replace(".", ",")}%)
                          </span>
                        </Badge>
                      ) : (
                        <Badge tone="neutral">Sem cotação</Badge>
                      )}

                      {confirmDeleteId === asset.id ? (
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeleteAsset(asset.id)}
                          >
                            Confirmar
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(asset.id)}
                          aria-label={`Remover ${asset.ticker} da carteira`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition duration-150 hover:text-expense cursor-pointer"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
