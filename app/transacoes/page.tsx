import { Suspense } from "react";
import { requireUserContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import AppShell from "../components/AppShell";
import { PageSkeleton } from "../components/PageSkeleton";
import TransactionsView from "../components/TransactionsView";
import { getCurrentMonth } from "../format";
import type { Transacao } from "../types";

async function TransactionsContent() {
  const { user, profile, avatarUrl } = await requireUserContext();
  const supabase = await createClient();
  const currentMonth = getCurrentMonth();

  const { data } = await supabase
    .from("transacoes")
    .select("id, user_id, descricao, valor_centavos, tipo, categoria, data")
    .order("data", { ascending: false });

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <TransactionsView
        initialTransactions={(data as Transacao[] | null) ?? []}
        initialMonth={currentMonth}
      />
    </AppShell>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TransactionsContent />
    </Suspense>
  );
}
