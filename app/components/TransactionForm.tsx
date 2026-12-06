"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { centsToInput, getTodayDate, parseCents } from "../format";
import { CATEGORIES_BY_TYPE, type Transacao, type TransactionType } from "../types";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Input from "./ui/Input";
import Select from "./ui/Select";

export type TransactionPayload = {
  descricao: string;
  valor_centavos: number;
  tipo: TransactionType;
  categoria: string;
  data: string;
};

type TransactionFormProps = {
  initialData?: Transacao | null;
  onSave: (payload: TransactionPayload) => Promise<void>;
  onCancel?: () => void;
  embedded?: boolean;
};

export default function TransactionForm({
  initialData = null,
  onSave,
  onCancel,
  embedded = false,
}: TransactionFormProps) {
  const isEditing = Boolean(initialData);

  const [description, setDescription] = useState(initialData?.descricao ?? "");
  const [valueInput, setValueInput] = useState(
    initialData ? centsToInput(initialData.valor_centavos) : ""
  );
  const [selectedType, setSelectedType] = useState<TransactionType>(
    initialData?.tipo ?? "despesa"
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialData?.categoria ?? CATEGORIES_BY_TYPE.despesa[0]
  );
  const [date, setDate] = useState(initialData?.data ?? "");

  const [descriptionError, setDescriptionError] = useState("");
  const [valueError, setValueError] = useState("");
  const [dateError, setDateError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const descriptionRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!initialData && !date) {
      queueMicrotask(() => {
        setDate(getTodayDate());
      });
    }
  }, [initialData, date]);

  const categories = CATEGORIES_BY_TYPE[selectedType];
  const categoryOptions = categories.includes(selectedCategory)
    ? categories
    : [selectedCategory, ...categories];

  function handleTypeChange(nextType: TransactionType) {
    setSelectedType(nextType);
    setSelectedCategory(CATEGORIES_BY_TYPE[nextType][0]);
  }

  function clearErrors() {
    setDescriptionError("");
    setValueError("");
    setDateError("");
    setFormError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearErrors();

    const cleanDescription = description.trim();
    const cents = parseCents(valueInput);
    const cleanDate = date.trim();

    if (!cleanDescription) {
      setDescriptionError("Informe uma descrição.");
      descriptionRef.current?.focus();
      return;
    }

    if (!Number.isSafeInteger(cents) || cents <= 0) {
      setValueError("Informe um valor maior que zero com até 2 casas decimais.");
      valueRef.current?.focus();
      return;
    }

    if (!cleanDate) {
      setDateError("Selecione uma data.");
      dateRef.current?.focus();
      return;
    }

    if (!categoryOptions.includes(selectedCategory)) {
      setFormError("Selecione uma categoria válida.");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        descricao: cleanDescription,
        valor_centavos: cents,
        tipo: selectedType,
        categoria: selectedCategory,
        data: cleanDate,
      });

      if (!isEditing) {
        setDescription("");
        setValueInput("");
        setSelectedType("despesa");
        setSelectedCategory(CATEGORIES_BY_TYPE.despesa[0]);
        setDate(getTodayDate());
      }
    } catch {
      setFormError("Não foi possível salvar a transação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const formContent = (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Input
        ref={descriptionRef}
        label="Descrição"
        name="descricao"
        type="text"
        placeholder="Ex: Supermercado"
        maxLength={120}
        value={description}
        onChange={(e) => {
          setDescription(e.target.value);
          if (descriptionError) setDescriptionError("");
        }}
        error={descriptionError}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          ref={valueRef}
          label="Valor"
          name="valor"
          type="text"
          inputMode="decimal"
          placeholder="0,00"
          value={valueInput}
          onChange={(e) => {
            setValueInput(e.target.value);
            if (valueError) setValueError("");
          }}
          error={valueError}
        />

        <Select
          label="Tipo"
          name="tipo"
          value={selectedType}
          onChange={(e) =>
            handleTypeChange(e.target.value === "receita" ? "receita" : "despesa")
          }
        >
          <option value="despesa">Despesa</option>
          <option value="receita">Receita</option>
        </Select>

        <Select
          label="Categoria"
          name="categoria"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>

        <Input
          ref={dateRef}
          label="Data"
          name="data"
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            if (dateError) setDateError("");
          }}
          error={dateError}
        />
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-xl border border-expense/30 bg-expense/10 px-3.5 py-2.5 text-xs font-medium text-expense"
        >
          {formError}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={loading} className={onCancel ? "" : "w-full"}>
          {!isEditing && <Plus aria-hidden="true" className="h-4 w-4" />}
          {isEditing ? "Salvar" : "Adicionar"}
        </Button>
      </div>
    </form>
  );

  if (embedded) {
    return formContent;
  }

  return (
    <Card>
      <div className="mb-5">
        <h2 className="text-base font-semibold text-foreground">Nova transação</h2>
        <p className="mt-1 text-sm text-muted">
          Registre uma receita ou despesa na sua conta.
        </p>
      </div>
      {formContent}
    </Card>
  );
}
