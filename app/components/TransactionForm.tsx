"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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

function getTextField(data: FormData, name: string): string {
  const entry = data.get(name);
  return typeof entry === "string" ? entry.trim() : "";
}

function parseValue(raw: string): number {
  if (!/^-?\d+([.,]\d+)?$/.test(raw)) return Number.NaN;
  return Number(raw.replace(",", "."));
}

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TransactionForm({ onAdd }: TransactionFormProps) {
  const [error, setError] = useState("");
  const [today, setToday] = useState("");
  const descriptionRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setToday(getTodayDate());
    });
  }, []);

  // O formulário cria uma transação e envia para a página.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const description = getTextField(data, "descricao");
    const value = parseValue(getTextField(data, "valor"));
    const type = getTextField(data, "tipo");
    const category = getTextField(data, "categoria");
    const date = getTextField(data, "data");

    if (!description) {
      setError("Digite uma descrição para a transação.");
      descriptionRef.current?.focus();
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setError("Informe um valor válido maior que zero.");
      valueRef.current?.focus();
      return;
    }

    if (!date) {
      setError("Selecione a data da transação.");
      dateRef.current?.focus();
      return;
    }

    if ((type !== "receita" && type !== "despesa") || !category) {
      setError("Selecione um tipo e uma categoria válidos.");
      return;
    }

    setError("");
    onAdd({
      id: generateId(),
      descricao: description,
      valor: value,
      tipo: type,
      categoria: category,
      data: date,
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
      <form onSubmit={handleSubmit} onChange={() => error && setError("")} noValidate className="mt-7 flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm font-medium">Descrição
          <input ref={descriptionRef} className={inputClass} name="descricao" type="text" placeholder="Ex: Compra do mercado" maxLength={120} required />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">Valor
            <input ref={valueRef} className={inputClass} name="valor" type="text" inputMode="decimal" placeholder="0,00" required />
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
            <input ref={dateRef} className={inputClass} name="data" type="date" defaultValue={today} required />
          </label>
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-expense/30 bg-expense/10 px-4 py-3 text-sm font-medium text-expense">
            {error}
          </p>
        )}
        <button className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-surface transition hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" type="submit">
          <span aria-hidden="true" className="text-lg leading-none">+</span> Adicionar
        </button>
      </form>
    </section>
  );
}
