import { Suspense } from "react";
import { requireUserContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import AppShell from "../components/AppShell";
import GoalsBudgetsView from "../components/GoalsBudgetsView";
import { PageSkeleton } from "../components/PageSkeleton";
import { getCurrentMonth } from "../format";
import type { Meta, Orcamento, Transacao } from "../types";

async function GoalsContent() {
  const { user, profile, avatarUrl } = await requireUserContext();
  const supabase = await createClient();
  const currentMonth = getCurrentMonth();

  const [budgetsRes, goalsRes, transactionsRes] = await Promise.all([
    supabase
      .from("orcamentos")
      .select("id, user_id, categoria, mes, limite_centavos"),
    supabase
      .from("metas")
      .select("id, user_id, titulo, valor_alvo_centavos, valor_atual_centavos, prazo")
      .order("prazo", { ascending: true }),
    supabase
      .from("transacoes")
      .select("id, user_id, descricao, valor_centavos, tipo, categoria, data"),
  ]);

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <GoalsBudgetsView
        userId={user.id}
        initialBudgets={(budgetsRes.data as Orcamento[] | null) ?? []}
        initialGoals={(goalsRes.data as Meta[] | null) ?? []}
        initialTransactions={(transactionsRes.data as Transacao[] | null) ?? []}
        initialMonth={currentMonth}
      />
    </AppShell>
  );
}

export default function GoalsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <GoalsContent />
    </Suspense>
  );
}
