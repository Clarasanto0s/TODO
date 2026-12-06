export type TransactionType = "receita" | "despesa";

export const CATEGORIES_BY_TYPE: Record<TransactionType, readonly string[]> = {
  despesa: ["Alimentação", "Transporte", "Moradia", "Lazer", "Estudos", "Outros"],
  receita: ["Salário", "Freelance", "Investimentos", "Presente", "Outros"],
};

export type Transacao = {
  id: string;
  descricao: string;
  valor: number; // Armazenado em centavos (inteiro positivo).
  tipo: TransactionType;
  categoria: string;
  data: string;
};
