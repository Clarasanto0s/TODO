# Controle de Gastos

App web simples para registrar receitas e despesas, ver o saldo e acompanhar o quanto sobra por mês. Objetivo de longo prazo: ajudar a criar uma reserva financeira.

Projeto de aprendizado. A pessoa que desenvolve é iniciante em ADS. Explique brevemente o que cada mudança faz.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS para estilo
- Sem bibliotecas extras, a menos que eu peça
- Versão 1: dados salvos no navegador (localStorage). Sem banco de dados ainda.

## Regras de trabalho (importante para economizar tokens)
- Faça UMA tarefa do `TODO.md` por vez. Pare quando terminar e espere o próximo pedido.
- Edite só os trechos necessários. Não reescreva arquivos inteiros.
- Não reabra arquivos que já estão no contexto.
- Não instale dependências novas sem perguntar.
- Código e nomes de variáveis em inglês. Textos da tela em português do Brasil.
- Componentes pequenos, um por arquivo, em `app/components/`.

## Modelo de dados
Transação:
- id: string
- descricao: string
- valor: number (sempre positivo)
- tipo: "receita" | "despesa"
- categoria: string
- data: string (formato AAAA-MM-DD)

## Telas (versão 1)
- Página única `/` com: resumo (receitas, despesas, saldo), formulário de nova transação e lista de transações.

## Como rodar
- `npm install`
- `npm run dev` (abre em http://localhost:3000)

## Onde estão as tarefas
Veja `TODO.md`. Marque `[x]` quando concluir.
