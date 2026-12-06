This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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
```
Depois, abra http://localhost:3000.

## Como o projeto foi construído
- Esqueleto da tela gerado no v0 e integrado por Pull Request
- Código revisado e melhorado em fases pelo agente do Antigravity, com um commit por fase
- Tarefas e regras do projeto nos arquivos `TODO.md` e `AGENTS.md`
