export type TransactionType = "receita" | "despesa";

export type UserRole = "user" | "admin";

export const CATEGORIES_BY_TYPE: Record<TransactionType, readonly string[]> = {
  despesa: ["Alimentação", "Transporte", "Moradia", "Lazer", "Estudos", "Outros"],
  receita: ["Salário", "Freelance", "Investimentos", "Presente", "Outros"],
};

export type Transacao = {
  id: string;
  user_id?: string;
  descricao: string;
  valor_centavos: number;
  tipo: TransactionType;
  categoria: string;
  data: string;
};

export type Meta = {
  id: string;
  user_id?: string;
  titulo: string;
  valor_alvo_centavos: number;
  valor_atual_centavos: number;
  prazo: string;
};

export type Orcamento = {
  id: string;
  user_id?: string;
  categoria: string;
  mes: string;
  limite_centavos: number;
};

export type AtivoCarteira = {
  id: string;
  user_id?: string;
  ticker: string;
  quantidade: number;
  preco_medio_centavos: number;
};

export type Perfil = {
  id: string;
  nome: string;
  avatar_path: string | null;
  role: UserRole;
  created_at?: string;
};
