# TODO — Controle de Gastos

## Versão 1: funciona no navegador, sem banco de dados

- [ ] 1. Limpar a página inicial padrão do Next.js e deixar só o título "Controle de Gastos"
- [ ] 2. Criar o tipo `Transacao` em `app/types.ts` (veja o modelo no AGENTS.md)
- [ ] 3. Criar o formulário de nova transação (descrição, valor, tipo, categoria, data), ainda sem salvar
- [ ] 4. Guardar as transações em uma lista (estado do React) e mostrar na tela
- [ ] 5. Salvar e carregar a lista usando localStorage
- [ ] 6. Mostrar o resumo: total de receitas, total de despesas e saldo
- [ ] 7. Botão para apagar uma transação
- [ ] 8. Deixar o layout bonito e responsivo no celular (Tailwind)
- [ ] 9. Revisar: testar tudo, corrigir bugs e fazer deploy na Vercel

## Versão 2 (depois)
- [ ] Filtro por mês
- [ ] Total por categoria
- [ ] Meta de reserva com barra de progresso

## Versão 3 (depois)
- [ ] Login e banco de dados (Supabase)
- [ ] Gráfico de gastos por categoria
