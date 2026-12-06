"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Search, Upload } from "lucide-react";
import { formatarMoeda, parseCents } from "../format";
import { CATEGORIES_BY_TYPE, type Transacao, type TransactionType } from "../types";
import { createClient } from "@/lib/supabase/client";
import CategoryChart, { type CategoryTotalItem } from "./CategoryChart";
import SummaryCard from "./SummaryCard";
import TransactionForm, { type TransactionPayload } from "./TransactionForm";
import TransactionList from "./TransactionList";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Dialog from "./ui/Dialog";
import Input from "./ui/Input";
import Select from "./ui/Select";

type TransactionsViewProps = {
  initialTransactions: Transacao[];
  initialMonth: string;
};

type LegacyLocalItem = {
  descricao?: unknown;
  valor?: unknown;
  valor_centavos?: unknown;
  tipo?: unknown;
  categoria?: unknown;
  data?: unknown;
};

function escapeCsvField(value: string): string {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}

export default function TransactionsView({
  initialTransactions,
  initialMonth,
}: TransactionsViewProps) {
  const [transactions, setTransactions] = useState<Transacao[]>(initialTransactions);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transacao | null>(null);
  const [localCount, setLocalCount] = useState(0);
  const [importing, setImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem("transacoes");
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setLocalCount(parsed.length);
        }
      } catch {
        setLocalCount(0);
      }
    });
  }, []);

  const allCategories = useMemo(() => {
    const set = new Set<string>([
      ...CATEGORIES_BY_TYPE.despesa,
      ...CATEGORIES_BY_TYPE.receita,
      ...transactions.map((t) => t.categoria),
    ]);
    return Array.from(set);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return transactions
      .filter((item) => {
        if (!showAllMonths && selectedMonth && !item.data.startsWith(selectedMonth)) {
          return false;
        }
        if (typeFilter !== "all" && item.tipo !== typeFilter) {
          return false;
        }
        if (categoryFilter !== "all" && item.categoria !== categoryFilter) {
          return false;
        }
        if (query && !item.descricao.toLowerCase().includes(query)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (b.data > a.data ? 1 : b.data < a.data ? -1 : 0));
  }, [transactions, showAllMonths, selectedMonth, typeFilter, categoryFilter, searchQuery]);

  const incomeCents = useMemo(
    () =>
      filteredTransactions
        .filter((item) => item.tipo === "receita")
        .reduce((sum, item) => sum + item.valor_centavos, 0),
    [filteredTransactions]
  );

  const expenseCents = useMemo(
    () =>
      filteredTransactions
        .filter((item) => item.tipo === "despesa")
        .reduce((sum, item) => sum + item.valor_centavos, 0),
    [filteredTransactions]
  );

  const chartType: TransactionType = typeFilter === "receita" ? "receita" : "despesa";

  const categoryTotals: CategoryTotalItem[] = useMemo(() => {
    const totals = new Map<string, number>();
    for (const item of filteredTransactions) {
      if (item.tipo !== chartType) continue;
      totals.set(item.categoria, (totals.get(item.categoria) ?? 0) + item.valor_centavos);
    }
    return Array.from(totals.entries())
      .map(([categoria, totalCentavos]) => ({ categoria, totalCentavos }))
      .sort((a, b) => b.totalCentavos - a.totalCentavos);
  }, [filteredTransactions, chartType]);

  async function handleAdd(payload: TransactionPayload) {
    setErrorMessage("");
    setStatusMessage("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transacoes")
      .insert(payload)
      .select("id, user_id, descricao, valor_centavos, tipo, categoria, data")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Erro ao criar transação.");
    }

    setTransactions((prev) => [data as Transacao, ...prev]);
    setCreateOpen(false);
    setStatusMessage("Transação adicionada.");
  }

  async function handleEdit(payload: TransactionPayload) {
    if (!editingTransaction) return;
    setErrorMessage("");
    setStatusMessage("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transacoes")
      .update(payload)
      .eq("id", editingTransaction.id)
      .select("id, user_id, descricao, valor_centavos, tipo, categoria, data")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Erro ao atualizar transação.");
    }

    setTransactions((prev) =>
      prev.map((item) => (item.id === editingTransaction.id ? (data as Transacao) : item))
    );
    setEditingTransaction(null);
    setStatusMessage("Transação atualizada.");
  }

  async function handleDelete(id: string) {
    setErrorMessage("");
    setStatusMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("transacoes").delete().eq("id", id);

    if (error) {
      setErrorMessage("Não foi possível apagar a transação.");
      return;
    }

    setTransactions((prev) => prev.filter((item) => item.id !== id));
    setStatusMessage("Transação removida.");
  }

  function handleExportCsv() {
    if (filteredTransactions.length === 0) return;

    const header = "data;tipo;categoria;descricao;valor";
    const rows = filteredTransactions.map((item) =>
      [
        escapeCsvField(item.data),
        escapeCsvField(item.tipo),
        escapeCsvField(item.categoria),
        escapeCsvField(item.descricao),
        escapeCsvField(formatarMoeda(item.valor_centavos)),
      ].join(";")
    );

    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = showAllMonths
      ? "transacoes-todo.csv"
      : `transacoes-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportLocalStorage() {
    setErrorMessage("");
    setStatusMessage("");
    setImporting(true);

    try {
      const raw = localStorage.getItem("transacoes");
      if (!raw) {
        setLocalCount(0);
        return;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setLocalCount(0);
        return;
      }

      const payloads: TransactionPayload[] = [];
      for (const entry of parsed as LegacyLocalItem[]) {
        const descricao =
          typeof entry.descricao === "string" ? entry.descricao.trim().slice(0, 120) : "";
        const tipo = entry.tipo === "receita" ? "receita" : "despesa";
        const categoria =
          typeof entry.categoria === "string" && entry.categoria.trim()
            ? entry.categoria.trim()
            : "Outros";
        const data =
          typeof entry.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.data)
            ? entry.data
            : "";

        let valorCentavos = Number.NaN;
        if (typeof entry.valor_centavos === "number" && Number.isSafeInteger(entry.valor_centavos)) {
          valorCentavos = entry.valor_centavos;
        } else if (typeof entry.valor === "number" && Number.isFinite(entry.valor)) {
          valorCentavos = Number.isInteger(entry.valor)
            ? entry.valor
            : parseCents(String(entry.valor));
        }

        if (descricao && data && Number.isSafeInteger(valorCentavos) && valorCentavos > 0) {
          payloads.push({
            descricao,
            valor_centavos: valorCentavos,
            tipo,
            categoria,
            data,
          });
        }
      }

      if (payloads.length === 0) {
        setErrorMessage("Nenhum registro válido encontrado neste navegador.");
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase
        .from("transacoes")
        .insert(payloads)
        .select("id, user_id, descricao, valor_centavos, tipo, categoria, data");

      if (error || !data) {
        setErrorMessage("Não foi possível importar os dados do navegador.");
        return;
      }

      setTransactions((prev) => [...(data as Transacao[]), ...prev]);
      localStorage.removeItem("transacoes");
      setLocalCount(0);
      setStatusMessage(
        `${data.length} ${data.length === 1 ? "transação importada" : "transações importadas"} para sua conta.`
      );
    } catch {
      setErrorMessage("Erro ao ler dados salvos neste navegador.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Transações
          </h1>
          <p className="mt-1 text-sm text-muted">
            Consulte, filtre, edite e exporte seus lançamentos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {localCount > 0 && (
            <Button
              variant="secondary"
              loading={importing}
              onClick={handleImportLocalStorage}
            >
              <Upload aria-hidden="true" className="h-4 w-4" />
              Importar dados deste navegador ({localCount})
            </Button>
          )}
          <Button
            variant="secondary"
            disabled={filteredTransactions.length === 0}
            onClick={handleExportCsv}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Nova transação
          </Button>
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-expense/30 bg-expense/10 px-4 py-3 text-sm font-medium text-expense"
        >
          {errorMessage}
        </p>
      )}

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-income/30 bg-income/10 px-4 py-3 text-sm font-medium text-income"
        >
          {statusMessage}
        </p>
      )}

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Buscar descrição"
            type="search"
            placeholder="Ex: Mercado"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            endAdornment={<Search aria-hidden="true" className="h-4 w-4 text-muted" />}
          />

          <div className="flex flex-col gap-1.5">
            <Input
              label="Mês"
              type="month"
              value={selectedMonth}
              disabled={showAllMonths}
              onChange={(e) => {
                if (e.target.value) setSelectedMonth(e.target.value);
              }}
            />
            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={showAllMonths}
                onChange={(e) => setShowAllMonths(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-line accent-brand"
              />
              Mostrar todos os meses
            </label>
          </div>

          <Select
            label="Tipo"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | TransactionType)}
          >
            <option value="all">Todos</option>
            <option value="despesa">Despesas</option>
            <option value="receita">Receitas</option>
          </Select>

          <Select
            label="Categoria"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">Todas</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <section aria-label="Resumo do filtro" className="grid gap-4 sm:grid-cols-3">
        <SummaryCard title="Receitas filtradas" valueCents={incomeCents} tone="income" />
        <SummaryCard title="Despesas filtradas" valueCents={expenseCents} tone="expense" />
        <SummaryCard
          title="Saldo filtrado"
          valueCents={incomeCents - expenseCents}
          tone="balance"
        />
      </section>

      <CategoryChart
        items={categoryTotals}
        title={
          chartType === "receita"
            ? "Receitas por categoria"
            : "Despesas por categoria"
        }
        barColor={chartType === "receita" ? "var(--income)" : "var(--brand)"}
      />

      <TransactionList
        transactions={filteredTransactions}
        onDelete={handleDelete}
        onEdit={(transaction) => setEditingTransaction(transaction)}
        title="Extrato"
        subtitle="Clique no lápis para editar ou em Apagar para remover."
      />

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nova transação"
      >
        <TransactionForm
          embedded
          onSave={handleAdd}
          onCancel={() => setCreateOpen(false)}
        />
      </Dialog>

      <Dialog
        open={Boolean(editingTransaction)}
        onClose={() => setEditingTransaction(null)}
        title="Editar transação"
      >
        {editingTransaction && (
          <TransactionForm
            key={editingTransaction.id}
            embedded
            initialData={editingTransaction}
            onSave={handleEdit}
            onCancel={() => setEditingTransaction(null)}
          />
        )}
      </Dialog>
    </div>
  );
}
