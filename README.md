# 💰 Controle de Gastos

Aplicativo web para organizar as finanças pessoais: registre receitas e despesas, defina metas e orçamentos por categoria, acompanhe indicadores do mercado financeiro e controle sua carteira de investimentos, tudo em um só lugar.

> 🚧 **Projeto iniciante e acadêmico, em construção e aperfeiçoamento.**
> Foi criado para fins de estudo e prática de desenvolvimento web. Por isso, ele **não realiza transações financeiras reais**, não se conecta a contas bancárias e **não deve ser usado com dados sigilosos** (como senhas de bancos, números de cartão ou documentos pessoais). Novas funcionalidades e melhorias estão sendo adicionadas aos poucos.

🔗 **Acesse o app:** [project-ik5pc.vercel.app](https://project-ik5pc.vercel.app/login)

## ✨ Funcionalidades

- **Autenticação:** cadastro e login com e-mail e senha, com aceite dos Termos de Uso.
- **Transações:** cadastro, edição e exclusão de receitas e despesas, com busca, filtro por mês, gráfico por categoria e exportação em CSV.
- **Metas e orçamentos:** orçamento mensal por categoria, com alertas automáticos ao atingir 80% e 100% do limite.
- **Mercado:** indicadores econômicos do Banco Central e cotações de ativos, com acompanhamento da valorização da carteira.
- **Perfil:** nome e foto de perfil (PNG, JPG ou WebP de até 2 MB) e exclusão definitiva da conta.
- **Painel administrativo:** métricas agregadas de uso, acessível somente a administradores.
- **PWA:** pode ser instalado no celular ou no computador.

## 🔒 Segurança e privacidade

- Cada usuário acessa **apenas os próprios dados**, garantido no banco por Row Level Security (RLS).
- Rotas protegidas: quem não está logado é redirecionado para o login.
- Chaves secretas ficam somente no servidor e nunca são enviadas ao navegador.
- Valores monetários são guardados em **centavos** (números inteiros), evitando erros de arredondamento.
- Fotos de perfil ficam em armazenamento privado, com limite de tamanho e tipos de arquivo permitidos.

## 🛠️ Tecnologias

- [Next.js](https://nextjs.org) e React, com TypeScript
- [Supabase](https://supabase.com) (autenticação, banco PostgreSQL e armazenamento de arquivos)
- [Vercel](https://vercel.com) para hospedagem
- API do [Banco Central do Brasil](https://dadosabertos.bcb.gov.br) e [brapi](https://brapi.dev) para dados de mercado

## 🚀 Como rodar localmente

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/Clarasanto0s/TODO.git
   cd TODO
   npm install
   ```

2. Crie um arquivo `.env.local` na raiz do projeto com as variáveis abaixo, preenchidas com os dados do seu próprio projeto no Supabase e da brapi:

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   BRAPI_TOKEN=
   ```

   > ⚠️ Nunca publique esse arquivo. Ele já está no `.gitignore`.

3. No Supabase, execute o conteúdo do arquivo `schema.sql` no SQL Editor para criar as tabelas e regras de segurança.

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Abra [http://localhost:3000](http://localhost:3000).

## ⚠️ Avisos

- Este é um **projeto de aprendizado**: pode conter erros, mudanças frequentes e funcionalidades incompletas.
- As informações de mercado exibidas podem ter atraso e **não constituem recomendação de investimento**.
- Sugestões e feedbacks são muito bem-vindos!

## 👩‍💻 Autoria

Projeto desenvolvido por **Ana Clara de Oliveira Santos**.
## 👩‍💻 Autoria

Projeto desenvolvido por **[seu nome]**.
