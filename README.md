# TODO

<<<<<<< HEAD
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
=======
# TODO - Controle Financeiro

App web para registrar receitas e despesas, ver o saldo e acompanhar para onde o dinheiro vai. Projeto de estudo, feito com Next.js e desenvolvido passo a passo com apoio de agentes de IA.

**Site publicado:** https://project-ik5pc.vercel.app

## Andamento do projeto

**Atualizado em 06/12/2026, às 19:24 (horário de Brasília).**

**Status:** versão 1 funcionando e publicada.

### O que já funciona
- Cadastro de receitas e despesas (descrição, valor, tipo, categoria e data)
- Resumo com total de receitas, total de despesas e saldo
- Lista de transações, da mais recente para a mais antiga, com opção de apagar
- Dados salvos no navegador (`localStorage`), sem perder ao recarregar a página
- Geração de id que funciona também em rede local (`http`), para testar no celular
- Validação do formulário, com mensagem de erro e foco no campo com problema; aceita vírgula decimal no valor
- Data de hoje como padrão e formatação de moeda em reais em um único lugar
- Confirmação antes de apagar uma transação
- Categorias diferentes para receitas e despesas
- Layout responsivo (computador e celular)

### O que ainda não foi feito
- Valores guardados em centavos, para evitar imprecisão com decimais
- Filtro por mês e total por categoria
- Editar uma transação existente
- Meta de reserva com barra de progresso
- Login e banco de dados (os dados hoje ficam só no navegador de cada pessoa)
- Aba de acompanhamento de ações

## Tecnologias
- [Next.js](https://nextjs.org) (App Router) e React
- TypeScript
- Tailwind CSS
- Publicação na [Vercel](https://vercel.com)

## Como rodar no computador
```bash
npm install
npm run dev
>>>>>>> 2d09ae15c8c163deb0f17b2febbe6080b8298c1c
```
Depois, abra http://localhost:3000.

<<<<<<< HEAD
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
=======
## Como o projeto foi construído
- Esqueleto da tela gerado no v0 e integrado por Pull Request
- Código revisado e melhorado em fases pelo agente do Antigravity, com um commit por fase
- Tarefas e regras do projeto nos arquivos `TODO.md` e `AGENTS.md`
>>>>>>> 2d09ae15c8c163deb0f17b2febbe6080b8298c1c
