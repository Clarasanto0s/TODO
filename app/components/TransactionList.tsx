"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Pencil, Receipt, Trash2 } from "lucide-react";
import { formatarData, formatarMoeda } from "../format";
import type { Transacao } from "../types";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import EmptyState from "./ui/EmptyState";

type TransactionListProps = {
  transactions: Transacao[];
  onDelete: (id: string) => Promise<void> | void;
  onEdit?: (transaction: Transacao) => void;
  title?: string;
  subtitle?: string;
  emptyAction?: React.ReactNode;
};

export default function TransactionList({
  transactions,
  onDelete,
  onEdit,
  title = "Transações",
  subtitle = "Movimentações registradas.",
  emptyAction,
}: TransactionListProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmingId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <Badge tone="neutral">
          {transactions.length} {transactions.length === 1 ? "registro" : "registros"}
        </Badge>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Nenhuma transação encontrada"
          description="Adicione receitas ou despesas para acompanhar o extrato."
          action={emptyAction}
        />
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {transactions.map((transaction, index) => {
            const formattedDate = formatarData(transaction.data);
            const formattedValue = formatarMoeda(transaction.valor_centavos);
            const itemLabel = `${transaction.descricao} (${formattedValue} em ${formattedDate}, registro ${index + 1})`;
            const isIncome = transaction.tipo === "receita";

            return (
              <li
                key={transaction.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background ${
                      isIncome ? "text-income" : "text-expense"
                    }`}
                  >
                    {isIncome ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p title={transaction.descricao} className="truncate text-sm font-semibold text-foreground">
                      {transaction.descricao}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {transaction.categoria} · {formattedDate}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isIncome ? "text-income" : "text-expense"
                    }`}
                  >
                    {isIncome ? "+ " : "− "}
                    {formattedValue}
                  </span>

                  <div className="flex items-center gap-1">
                    {confirmingId === transaction.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={deletingId === transaction.id}
                          onClick={() => handleConfirmDelete(transaction.id)}
                          aria-label={`Confirmar exclusão de ${itemLabel}`}
                        >
                          Confirmar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmingId(null)}
                        >
                          Cancelar
                        </Button>
                      </>
                    ) : (
                      <>
                        {onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(transaction)}
                            aria-label={`Editar ${itemLabel}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition duration-150 hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
                          >
                            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmingId(transaction.id)}
                          aria-label={`Apagar ${itemLabel}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-muted transition duration-150 hover:bg-background hover:text-expense focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Apagar</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
