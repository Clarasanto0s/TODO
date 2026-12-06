# TODO

Controle financeiro pessoal desenvolvido com Next.js (App Router), TypeScript, Tailwind CSS e Supabase.

## Funcionalidades

- Autenticação com e-mail e senha, recuperação de senha, proteção de rotas via `proxy.ts` e confirmação no servidor.
- Visão geral mensal com receitas, despesas, saldo, metas e alertas de orçamento.
- Transações salvas no PostgreSQL em centavos inteiros (`valor_centavos`), com filtro por mês, busca, edição, gráfico por categoria, exportação CSV e importação opcional do `localStorage`.
- Orçamentos mensais por categoria com avisos aos 80% e 100% e metas de reserva com progresso e prazo.
- Mercado financeiro com indicadores públicos do Banco Central (Selic, CDI, Dólar PTAX e IPCA), carteira de ativos e cotações via brapi consultadas no servidor.
- Perfil com alteração de nome, upload de foto em bucket privado (`avatars`), modo escuro, PWA instalável e exclusão definitiva da conta e dados.
- Painel administrativo (`/admin`) restrito a `role = 'admin'`, exibindo apenas contagens agregadas.

## Tecnologias

- Next.js 16 (App Router) e TypeScript
- Tailwind CSS v4
- Supabase (`@supabase/supabase-js` e `@supabase/ssr`)
- `lucide-react` e `recharts`

## Configuração do banco de dados (Supabase)

1. Crie um projeto no Supabase.
2. Abra o **SQL Editor** e execute todo o conteúdo de `supabase/schema.sql`.
3. Em **Authentication** > **URL Configuration**, adicione as URLs de redirecionamento permitidas:
   - `http://localhost:3000/auth/callback`
   - `https://SEU-DOMINIO.vercel.app/auth/callback`

## Variáveis de ambiente

Crie o arquivo `.env.local` na raiz de `controle-gastos` (nunca envie esse arquivo para o Git) e configure as mesmas variáveis nas configurações do projeto na Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_do_supabase
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key_do_supabase
BRAPI_TOKEN=seu_token_da_brapi
```

Observações de segurança:
- `SUPABASE_SERVICE_ROLE_KEY` e `BRAPI_TOKEN` são usadas apenas no servidor e nunca devem receber o prefixo `NEXT_PUBLIC_`.

## Criar usuário administrador

1. Cadastre sua conta normalmente pela tela `/login`.
2. No SQL Editor do Supabase, promova seu usuário para administrador executando:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'seu-email@exemplo.com'
);
```

## Rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Documentos legais

Preencha os campos entre colchetes (`[...]`) nos arquivos:
- `content/termos-de-uso.md`
- `content/sobre-a-criadora.md`
