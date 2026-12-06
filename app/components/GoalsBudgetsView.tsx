"use client";

import { useMemo, useState, type FormEvent } from "react";
import { PiggyBank, Plus, Target, Trash2 } from "lucide-react";
import {
  centsToInput,
  formatarData,
  formatarMes,
  formatarMoeda,
  getTodayDate,
  parseCents,
} from "../format";
import { CATEGORIES_BY_TYPE, type Meta, type Orcamento, type Transacao } from "../types";
import { createClient } from "@/lib/supabase/client";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Dialog from "./ui/Dialog";
import EmptyState from "./ui/EmptyState";
import Input from "./ui/Input";
import Select from "./ui/Select";

type GoalsBudgetsViewProps = {
  userId: string;
  initialBudgets: Orcamento[];
  initialGoals: Meta[];
  initialTransactions: Transacao[];
  initialMonth: string;
};

function getDaysRemaining(deadline: string): number {
  const today = new Date(`${getTodayDate()}T00:00:00`);
  const target = new Date(`${deadline}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function GoalsBudgetsView({
  userId,
  initialBudgets,
  initialGoals,
  initialTransactions,
  initialMonth,
}: GoalsBudgetsViewProps) {
  const [budgets, setBudgets] = useState<Orcamento[]>(initialBudgets);
  const [goals, setGoals] = useState<Meta[]>(initialGoals);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);

  // Formulário de orçamento mensal
  const [budgetCategory, setBudgetCategory] = useState(CATEGORIES_BY_TYPE.despesa[0]);
  const [budgetLimit, setBudgetLimit] = useState("");
  const [budgetError, setBudgetError] = useState("");
  const [budgetLoading, setBudgetLoading] = useState(false);

  // Formulário de meta de reserva
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCurrent, setGoalCurrent] = useState("0,00");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [goalError, setGoalError] = useState("");
  const [goalLoading, setGoalLoading] = useState(false);

  // Diálogo de aporte / atualização de saldo na meta
  const [updatingGoal, setUpdatingGoal] = useState<Meta | null>(null);
  const [updatedAmount, setUpdatedAmount] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  const [confirmDeleteBudgetId, setConfirmDeleteBudgetId] = useState<string | null>(null);
  const [confirmDeleteGoalId, setConfirmDeleteGoalId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const monthBudgets = useMemo(() => {
    return budgets
      .filter((b) => b.mes === selectedMonth)
      .map((budget) => {
        const spentCents = initialTransactions
          .filter(
            (t) =>
              t.tipo === "despesa" &&
              t.data.startsWith(selectedMonth) &&
              t.categoria === budget.categoria
          )
          .reduce((sum, t) => sum + t.valor_centavos, 0);
        const pct = Math.round((spentCents / budget.limite_centavos) * 100);
        return { ...budget, spentCents, pct };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, initialTransactions, selectedMonth]);

  async function handleSaveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBudgetError("");
    setStatusMessage("");

    const limitCents = parseCents(budgetLimit);
    if (!Number.isSafeInteger(limitCents) || limitCents <= 0) {
      setBudgetError("Informe um limite maior que zero com até 2 casas decimais.");
      return;
    }

    setBudgetLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("orcamentos")
        .upsert(
          {
            user_id: userId,
            categoria: budgetCategory,
            mes: selectedMonth,
            limite_centavos: limitCents,
          },
          { onConflict: "user_id,categoria,mes" }
        )
        .select("id, user_id, categoria, mes, limite_centavos")
        .single();

      if (error || !data) {
        setBudgetError("Não foi possível salvar o orçamento.");
        return;
      }

      const saved = data as Orcamento;
      setBudgets((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
      });
      setBudgetLimit("");
      setStatusMessage("Orçamento salvo.");
    } finally {
      setBudgetLoading(false);
    }
  }

  async function handleDeleteBudget(id: string) {
    setStatusMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("orcamentos").delete().eq("id", id);
    if (!error) {
      setBudgets((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteBudgetId(null);
      setStatusMessage("Orçamento removido.");
    }
  }

  async function handleCreateGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGoalError("");
    setStatusMessage("");

    const cleanTitle = goalTitle.trim();
    const targetCents = parseCents(goalTarget);
    const currentCents = parseCents(goalCurrent || "0");

    if (!cleanTitle) {
      setGoalError("Informe o título da meta.");
      return;
    }
    if (!Number.isSafeInteger(targetCents) || targetCents <= 0) {
      setGoalError("Informe um valor alvo maior que zero.");
      return;
    }
    if (!Number.isSafeInteger(currentCents) || currentCents < 0) {
      setGoalError("O valor inicial não pode ser negativo.");
      return;
    }
    if (!goalDeadline) {
      setGoalError("Selecione um prazo para a meta.");
      return;
    }

    setGoalLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("metas")
        .insert({
          titulo: cleanTitle,
          valor_alvo_centavos: targetCents,
          valor_atual_centavos: currentCents,
          prazo: goalDeadline,
        })
        .select("id, user_id, titulo, valor_alvo_centavos, valor_atual_centavos, prazo")
        .single();

      if (error || !data) {
        setGoalError("Não foi possível cadastrar a meta.");
        return;
      }

      setGoals((prev) =>
        [...prev, data as Meta].sort((a, b) => (a.prazo > b.prazo ? 1 : -1))
      );
      setGoalTitle("");
      setGoalTarget("");
      setGoalCurrent("0,00");
      setGoalDeadline("");
      setStatusMessage("Meta cadastrada.");
    } finally {
      setGoalLoading(false);
    }
  }

  async function handleUpdateGoalAmount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!updatingGoal) return;
    setUpdateError("");
    setStatusMessage("");

    const nextCents = parseCents(updatedAmount);
    if (!Number.isSafeInteger(nextCents) || nextCents < 0) {
      setUpdateError("Informe um valor válido maior ou igual a zero.");
      return;
    }

    setUpdateLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("metas")
        .update({ valor_atual_centavos: nextCents })
        .eq("id", updatingGoal.id)
        .select("id, user_id, titulo, valor_alvo_centavos, valor_atual_centavos, prazo")
        .single();

      if (error || !data) {
        setUpdateError("Não foi possível atualizar o valor da meta.");
        return;
      }

      setGoals((prev) =>
        prev.map((item) => (item.id === updatingGoal.id ? (data as Meta) : item))
      );
      setUpdatingGoal(null);
      setStatusMessage("Valor da meta atualizado.");
    } finally {
      setUpdateLoading(false);
    }
  }

  async function handleDeleteGoal(id: string) {
    setStatusMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("metas").delete().eq("id", id);
    if (!error) {
      setGoals((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteGoalId(null);
      setStatusMessage("Meta removida.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Metas e orçamentos
          </h1>
          <p className="mt-1 text-sm text-muted">
            Defina limites mensais por categoria e acompanhe suas reservas.
          </p>
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Mês do orçamento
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

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-income/30 bg-income/10 px-4 py-3 text-sm font-medium text-income"
        >
          {statusMessage}
        </p>
      )}

      <section aria-labelledby="budgets-heading" className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h2 id="budgets-heading" className="text-base font-semibold text-foreground">
            Definir orçamento
          </h2>
          <p className="mt-1 text-sm text-muted capitalize">
            Limite para {formatarMes(selectedMonth)}.
          </p>

          <form onSubmit={handleSaveBudget} noValidate className="mt-5 flex flex-col gap-4">
            <Select
              label="Categoria de despesa"
              value={budgetCategory}
              onChange={(e) => setBudgetCategory(e.target.value)}
            >
              {CATEGORIES_BY_TYPE.despesa.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>

            <Input
              label="Limite mensal"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={budgetLimit}
              onChange={(e) => {
                setBudgetLimit(e.target.value);
                if (budgetError) setBudgetError("");
              }}
              error={budgetError}
            />

            <Button type="submit" loading={budgetLoading}>
              Salvar
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Consumo por categoria
              </h2>
              <p className="mt-1 text-sm text-muted">
                Alertas automáticos ao atingir 80% e 100% do limite.
              </p>
            </div>
            <Badge tone="neutral">{monthBudgets.length}</Badge>
          </div>

          {monthBudgets.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              title="Nenhum orçamento definido neste mês"
              description="Defina um limite ao lado para receber alertas aos 80% e 100%."
            />
          ) : (
            <ul className="mt-5 flex flex-col gap-4">
              {monthBudgets.map((item) => {
                const barWidth = Math.min(100, item.pct);
                const barColor =
                  item.pct >= 100
                    ? "bg-expense"
                    : item.pct >= 80
                      ? "bg-warning"
                      : "bg-brand";

                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-line bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {item.categoria}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.pct >= 100 ? (
                          <Badge tone="expense">100% atingido ({item.pct}%)</Badge>
                        ) : item.pct >= 80 ? (
                          <Badge tone="warning">Aviso 80% ({item.pct}%)</Badge>
                        ) : (
                          <Badge tone="neutral">{item.pct}%</Badge>
                        )}
                        {confirmDeleteBudgetId === item.id ? (
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteBudget(item.id)}
                            >
                              Confirmar
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteBudgetId(null)}
                            >
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteBudgetId(item.id)}
                            aria-label={`Remover orçamento de ${item.categoria}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition duration-150 hover:text-expense cursor-pointer"
                          >
                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-line">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-muted tabular-nums">
                      Gasto: <span className="font-semibold text-foreground">{formatarMoeda(item.spentCents)}</span> de{" "}
                      <span className="font-semibold text-foreground">{formatarMoeda(item.limite_centavos)}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </section>

      <section aria-labelledby="goals-heading" className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h2 id="goals-heading" className="text-base font-semibold text-foreground">
            Nova meta de reserva
          </h2>
          <p className="mt-1 text-sm text-muted">
            Planeje objetivos financeiros com valor e prazo.
          </p>

          <form onSubmit={handleCreateGoal} noValidate className="mt-5 flex flex-col gap-4">
            <Input
              label="Título da meta"
              placeholder="Ex: Reserva de emergência"
              maxLength={80}
              value={goalTitle}
              onChange={(e) => {
                setGoalTitle(e.target.value);
                if (goalError) setGoalError("");
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Valor alvo"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={goalTarget}
                onChange={(e) => {
                  setGoalTarget(e.target.value);
                  if (goalError) setGoalError("");
                }}
              />
              <Input
                label="Valor guardado"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={goalCurrent}
                onChange={(e) => {
                  setGoalCurrent(e.target.value);
                  if (goalError) setGoalError("");
                }}
              />
            </div>

            <Input
              label="Prazo"
              type="date"
              value={goalDeadline}
              onChange={(e) => {
                setGoalDeadline(e.target.value);
                if (goalError) setGoalError("");
              }}
            />

            {goalError && (
              <p role="alert" className="text-xs font-medium text-expense">
                {goalError}
              </p>
            )}

            <Button type="submit" loading={goalLoading}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Criar meta
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Metas cadastradas
              </h2>
              <p className="mt-1 text-sm text-muted">
                Atualize o valor acumulado conforme guardar recursos.
              </p>
            </div>
            <Badge tone="neutral">{goals.length}</Badge>
          </div>

          {goals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Nenhuma meta de reserva"
              description="Crie uma meta ao lado para acompanhar quanto falta até o prazo."
            />
          ) : (
            <ul className="mt-5 flex flex-col gap-4">
              {goals.map((goal) => {
                const pct = Math.min(
                  100,
                  Math.round((goal.valor_atual_centavos / goal.valor_alvo_centavos) * 100)
                );
                const remaining = Math.max(
                  0,
                  goal.valor_alvo_centavos - goal.valor_atual_centavos
                );
                const daysLeft = getDaysRemaining(goal.prazo);
                const completed = goal.valor_atual_centavos >= goal.valor_alvo_centavos;

                return (
                  <li
                    key={goal.id}
                    className="rounded-xl border border-line bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {goal.titulo}
                      </span>
                      <div className="flex items-center gap-2">
                        {completed ? (
                          <Badge tone="income">Concluída</Badge>
                        ) : daysLeft < 0 ? (
                          <Badge tone="expense">Prazo encerrado</Badge>
                        ) : (
                          <Badge tone="brand">{daysLeft} dias restantes</Badge>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-line">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          completed ? "bg-income" : "bg-brand"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted tabular-nums">
                      <span>
                        {formatarMoeda(goal.valor_atual_centavos)} de{" "}
                        {formatarMoeda(goal.valor_alvo_centavos)} ({pct}%)
                      </span>
                      <span>
                        Faltam {formatarMoeda(remaining)} · Prazo {formatarData(goal.prazo)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setUpdatingGoal(goal);
                          setUpdatedAmount(centsToInput(goal.valor_atual_centavos));
                          setUpdateError("");
                        }}
                      >
                        Atualizar valor
                      </Button>

                      {confirmDeleteGoalId === goal.id ? (
                        <>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeleteGoal(goal.id)}
                          >
                            Confirmar
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteGoalId(null)}
                          >
                            Cancelar
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteGoalId(goal.id)}
                        >
                          Excluir
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </section>

      <Dialog
        open={Boolean(updatingGoal)}
        onClose={() => setUpdatingGoal(null)}
        title={updatingGoal ? `Atualizar: ${updatingGoal.titulo}` : "Atualizar meta"}
      >
        <form onSubmit={handleUpdateGoalAmount} noValidate className="flex flex-col gap-4">
          <Input
            label="Valor guardado atual"
            type="text"
            inputMode="decimal"
            value={updatedAmount}
            onChange={(e) => {
              setUpdatedAmount(e.target.value);
              if (updateError) setUpdateError("");
            }}
            error={updateError}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setUpdatingGoal(null)}>
              Cancelar
            </Button>
            <Button type="submit" loading={updateLoading}>
              Salvar
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
