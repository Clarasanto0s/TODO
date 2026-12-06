"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Target } from "lucide-react";
import { formatarData, formatarMes, formatarMoeda } from "../format";
import type { Meta, Orcamento, Transacao } from "../types";
import { createClient } from "@/lib/supabase/client";
import SummaryCard from "./SummaryCard";
import TransactionForm, { type TransactionPayload } from "./TransactionForm";
import TransactionList from "./TransactionList";
import Badge from "./ui/Badge";
import Card from "./ui/Card";
import EmptyState from "./ui/EmptyState";

type OverviewViewProps = {
  initialTransactions: Transacao[];
  initialBudgets: Orcamento[];
  initialGoals: Meta[];
  initialMonth: string;
};

export default function OverviewView({
  initialTransactions,
  initialBudgets,
  initialGoals,
  initialMonth,
}: OverviewViewProps) {
  const [transactions, setTransactions] = useState<Transacao[]>(initialTransactions);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [actionError, setActionError] = useState("");

  const monthTransactions = useMemo(
    () =>
      transactions
        .filter((item) => item.data.startsWith(selectedMonth))
        .sort((a, b) => (b.data > a.data ? 1 : b.data < a.data ? -1 : 0)),
    [transactions, selectedMonth]
  );

  const incomeCents = useMemo(
    () =>
      monthTransactions
        .filter((item) => item.tipo === "receita")
        .reduce((sum, item) => sum + item.valor_centavos, 0),
    [monthTransactions]
  );

  const expenseCents = useMemo(
    () =>
      monthTransactions
        .filter((item) => item.tipo === "despesa")
        .reduce((sum, item) => sum + item.valor_centavos, 0),
    [monthTransactions]
  );

  const budgetAlerts = useMemo(() => {
    const monthBudgets = initialBudgets.filter((b) => b.mes === selectedMonth);
    return monthBudgets
      .map((budget) => {
        const spent = monthTransactions
          .filter((t) => t.tipo === "despesa" && t.categoria === budget.categoria)
          .reduce((sum, t) => sum + t.valor_centavos, 0);
        const pct = Math.round((spent / budget.limite_centavos) * 100);
        return { ...budget, spent, pct };
      })
      .filter((item) => item.pct >= 80)
      .sort((a, b) => b.pct - a.pct);
  }, [initialBudgets, monthTransactions, selectedMonth]);

  async function handleAddTransaction(payload: TransactionPayload) {
    setActionError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transacoes")
      .insert(payload)
      .select("id, user_id, descricao, valor_centavos, tipo, categoria, data")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Erro ao salvar transação.");
    }

    setTransactions((prev) => [data as Transacao, ...prev]);
  }

  async function handleDeleteTransaction(id: string) {
    setActionError("");
    const supabase = createClient();
    const { error } = await supabase.from("transacoes").delete().eq("id", id);

    if (error) {
      setActionError("Não foi possível excluir a transação.");
      return;
    }

    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Visão geral
          </h1>
          <p className="mt-1 text-sm text-muted capitalize">
            Resumo de {formatarMes(selectedMonth)}
          </p>
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Mês de referência
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) setSelectedMonth(e.target.value);
            }}
            className="h-10 rounded-xl border border-line bg-surface px-3 text-sm text-foreground outline-none transition duration-150 focus-visible:border-brand-accent focus-visible:ring-2 focus-visible:ring-brand-accent/20"
          />
        </label>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-xl border border-expense/30 bg-expense/10 px-4 py-3 text-sm font-medium text-expense"
        >
          {actionError}
        </p>
      )}

      <section aria-label="Totais do mês" className="grid gap-4 sm:grid-cols-3">
        <SummaryCard title="Receitas" valueCents={incomeCents} tone="income" />
        <SummaryCard title="Despesas" valueCents={expenseCents} tone="expense" />
        <SummaryCard
          title="Saldo"
          valueCents={incomeCents - expenseCents}
          tone="balance"
        />
      </section>

      {budgetAlerts.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden="true" className="h-4 w-4 text-warning" />
              <h2 className="text-sm font-semibold text-foreground">
                Alertas de orçamento
              </h2>
            </div>
            <Link
              href="/metas"
              className="text-xs font-semibold text-brand-accent hover:underline"
            >
              Gerenciar orçamentos
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {budgetAlerts.map((item) => {
              const reachedLimit = item.pct >= 100;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-line bg-background p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {item.categoria}
                    </span>
                    <Badge tone={reachedLimit ? "expense" : "warning"}>
                      {item.pct}% utilizado
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted tabular-nums">
                    {formatarMoeda(item.spent)} de {formatarMoeda(item.limite_centavos)}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TransactionForm onSave={handleAddTransaction} />
        <div className="flex flex-col gap-6">
          <TransactionList
            transactions={monthTransactions.slice(0, 6)}
            onDelete={handleDeleteTransaction}
            title="Últimas transações do mês"
            subtitle={
              monthTransactions.length > 6
                ? `Exibindo 6 de ${monthTransactions.length} lançamentos.`
                : "Lançamentos do mês selecionado."
            }
            emptyAction={
              <Link
                href="/transacoes"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-accent hover:underline"
              >
                Ver todas as transações
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-foreground">Metas de reserva</h2>
              <Link
                href="/metas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-accent hover:underline"
              >
                Abrir metas
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
            {initialGoals.length === 0 ? (
              <EmptyState
                icon={Target}
                title="Nenhuma meta cadastrada"
                description="Defina um objetivo de reserva e acompanhe o progresso."
              />
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {initialGoals.slice(0, 3).map((goal) => {
                  const pct = Math.min(
                    100,
                    Math.round((goal.valor_atual_centavos / goal.valor_alvo_centavos) * 100)
                  );
                  return (
                    <li
                      key={goal.id}
                      className="rounded-xl border border-line bg-background p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-foreground">
                          {goal.titulo}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-brand-accent">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-brand transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted tabular-nums">
                        {formatarMoeda(goal.valor_atual_centavos)} de{" "}
                        {formatarMoeda(goal.valor_alvo_centavos)} · Prazo {formatarData(goal.prazo)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
