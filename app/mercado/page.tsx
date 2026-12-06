import { Suspense } from "react";
import { requireUserContext } from "@/lib/auth";
import { getBcbIndicators, getBrapiQuotes } from "@/lib/market";
import { createClient } from "@/lib/supabase/server";
import AppShell from "../components/AppShell";
import MarketView from "../components/MarketView";
import { PageSkeleton } from "../components/PageSkeleton";
import type { AtivoCarteira } from "../types";

async function MarketContent() {
  const { user, profile, avatarUrl } = await requireUserContext();
  const supabase = await createClient();

  const [indicators, carteiraRes] = await Promise.all([
    getBcbIndicators(),
    supabase
      .from("carteira")
      .select("id, user_id, ticker, quantidade, preco_medio_centavos")
      .order("ticker", { ascending: true }),
  ]);

  const assets = (carteiraRes.data as AtivoCarteira[] | null) ?? [];
  const quotes = await getBrapiQuotes(assets.map((item) => item.ticker));

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <MarketView
        userId={user.id}
        indicators={indicators}
        initialAssets={assets}
        initialQuotes={quotes}
      />
    </AppShell>
  );
}

export default function MarketPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MarketContent />
    </Suspense>
  );
}
