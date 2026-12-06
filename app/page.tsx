import { Suspense } from "react";
import { requireUserContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import AppShell from "./components/AppShell";
import OverviewView from "./components/OverviewView";
import { PageSkeleton } from "./components/PageSkeleton";
import { getCurrentMonth } from "./format";
import type { Meta, Orcamento, Transacao } from "./types";

async function OverviewContent() {
  const { user, profile, avatarUrl } = await requireUserContext();
  const supabase = await createClient();
  const currentMonth = getCurrentMonth();

  const [transactionsRes, budgetsRes, goalsRes] = await Promise.all([
    supabase
      .from("transacoes")
      .select("id, user_id, descricao, valor_centavos, tipo, categoria, data")
      .order("data", { ascending: false }),
    supabase
      .from("orcamentos")
      .select("id, user_id, categoria, mes, limite_centavos"),
    supabase
      .from("metas")
      .select("id, user_id, titulo, valor_alvo_centavos, valor_atual_centavos, prazo")
      .order("prazo", { ascending: true }),
  ]);

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <OverviewView
        initialTransactions={(transactionsRes.data as Transacao[] | null) ?? []}
        initialBudgets={(budgetsRes.data as Orcamento[] | null) ?? []}
        initialGoals={(goalsRes.data as Meta[] | null) ?? []}
        initialMonth={currentMonth}
      />
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}
