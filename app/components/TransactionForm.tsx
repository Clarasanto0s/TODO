"use client";

import type { FormEvent } from "react";
import type { Transacao } from "../types";

type TransactionFormProps = {
  onAdd: (transaction: Transacao) => void;
};

const inputClass = "h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-foreground outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15";

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function TransactionForm({ onAdd }: TransactionFormProps) {
  // O formulário cria uma transação e envia para a página.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const description = String(data.get("descricao")).trim();
    const value = Number(data.get("valor"));

    if (!description || !Number.isFinite(value) || value <= 0) return;

    onAdd({
      id: generateId(),
      descricao: description,
      valor: value,
      tipo: data.get("tipo") === "receita" ? "receita" : "despesa",
      categoria: String(data.get("categoria")),
      data: String(data.get("data")),
    });
    form.reset();
  }

  return (
    <section aria-labelledby="form-title" className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-xl text-brand">+</span>
        <div>
          <h2 id="form-title" className="text-lg font-semibold tracking-tight">Nova transação</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">Adicione uma receita ou despesa ao seu controle.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm font-medium">Descrição
          <input className={inputClass} name="descricao" type="text" placeholder="Ex: Compra do mercado" maxLength={120} required />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">Valor
            <input className={inputClass} name="valor" type="number" placeholder="0,00" min="0.01" step="0.01" required />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">Tipo
            <select className={inputClass} name="tipo" defaultValue="despesa">
              <option value="despesa">Despesa</option>
              <option value="receita">Receita</option>
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">Categoria
            <select className={inputClass} name="categoria" defaultValue="Alimentação">
              {["Alimentação", "Transporte", "Moradia", "Lazer", "Estudos", "Outros"].map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">Data
            <input className={inputClass} name="data" type="date" required />
          </label>
        </div>
        <button className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-surface transition hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" type="submit">
          <span aria-hidden="true" className="text-lg leading-none">+</span> Adicionar
        </button>
      </form>
    </section>
  );
}
