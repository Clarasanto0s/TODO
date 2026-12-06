"use client";

import { useEffect, useState } from "react";
import SummaryCard from "./components/SummaryCard";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import type { Transacao } from "./types";

const STORAGE_KEY = "transacoes";

export default function Home() {
  // As transações são carregadas e salvas no localStorage do navegador.
  const [transactions, setTransactions] = useState<Transacao[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setTransactions(parsed);
          }
        }
      } catch {
        // Ignora dados corrompidos no localStorage para não quebrar a página.
      } finally {
        setHasLoaded(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions, hasLoaded]);

  // Os totais são recalculados sempre que a lista muda.
  const income = transactions.filter((item) => item.tipo === "receita").reduce((total, item) => total + item.valor, 0);
  const expenses = transactions.filter((item) => item.tipo === "despesa").reduce((total, item) => total + item.valor, 0);
  const sortedTransactions = [...transactions].sort((a, b) => b.data.localeCompare(a.data));

  function addTransaction(transaction: Transacao) {
    setTransactions((current) => [transaction, ...current]);
  }

  function deleteTransaction(id: string) {
    setTransactions((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5 sm:px-8">
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-lg font-bold text-surface">C</span>
          <div>
            <h1 className="text-base font-semibold tracking-tight">Controle de Gastos</h1>
            <p className="text-xs text-muted">Suas finanças, com clareza.</p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Seu espaço financeiro</p>
          <h2 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Seu dinheiro, sob controle.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">Um lugar simples para acompanhar o que entra e o que sai.</p>
        </div>
        <section aria-labelledby="overview-title">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="overview-title" className="text-sm font-semibold">Visão geral</h2>
            <span className="text-xs text-muted">Todas as transações</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard title="Receitas" value={income} tone="income" />
            <SummaryCard title="Despesas" value={expenses} tone="expense" />
            <SummaryCard title="Saldo" value={income - expenses} tone="balance" />
          </div>
        </section>
        <div className="mt-7 grid items-start gap-5 lg:grid-cols-2">
          <TransactionForm onAdd={addTransaction} />
          <TransactionList transactions={sortedTransactions} onDelete={deleteTransaction} />
        </div>
        <p className="mt-8 text-center text-xs leading-relaxed text-muted">Feito para ajudar você a cuidar melhor do seu dinheiro.</p>
      </main>
    </div>
  );
}
