"use client";

import { useState } from "react";
import { formatarMoeda } from "../format";
import type { Transacao } from "../types";

type TransactionListProps = {
  transactions: Transacao[];
  onDelete: (id: string) => void;
};

export default function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  return (
    <section aria-labelledby="transactions-title" className="flex min-h-96 flex-col rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="transactions-title" className="text-lg font-semibold tracking-tight">Transações</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">Acompanhe suas movimentações.</p>
        </div>
        <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">{transactions.length} {transactions.length === 1 ? "registro" : "registros"}</span>
      </div>
      {transactions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
          <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-background text-2xl text-muted">≡</div>
          <div>
            <p className="font-semibold">Nenhuma transação ainda</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">Suas receitas e despesas aparecerão aqui.</p>
          </div>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {transactions.map((transaction, index) => {
            const formattedDate = transaction.data.split("-").reverse().join("/");
            const formattedValue = formatarMoeda(transaction.valor);
            const itemLabel = `${transaction.descricao} (${formattedValue} em ${formattedDate}, registro ${index + 1})`;

            return (
              <li key={transaction.id} className="flex items-center justify-between gap-3 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background text-lg ${transaction.tipo === "receita" ? "text-income" : "text-expense"}`}>{transaction.tipo === "receita" ? "↗" : "↘"}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{transaction.descricao}</p>
                    <p className="mt-1 text-xs text-muted">{transaction.categoria} · {formattedDate}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`text-sm font-semibold ${transaction.tipo === "receita" ? "text-income" : "text-expense"}`}>
                    {transaction.tipo === "receita" ? "+ " : "− "}{formattedValue}
                  </span>
                  {confirmingId === transaction.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(transaction.id);
                          setConfirmingId(null);
                        }}
                        aria-label={`Confirmar exclusão de ${itemLabel}`}
                        className="rounded-lg bg-expense px-2.5 py-1 text-xs font-semibold text-surface transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-expense"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-muted transition hover:bg-background focus-visible:outline-2 focus-visible:outline-brand"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(transaction.id)}
                      aria-label={`Apagar ${itemLabel}`}
                      className="rounded-lg px-2 py-1 text-sm text-muted transition hover:bg-background hover:text-expense focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      Apagar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
