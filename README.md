# Carteira Mercado Bitcoin — Fechamento Diário + P&L

Dashboard em React + Vite que consome **API pública do Mercado Bitcoin** para:
- buscar **fechamento diário (day-summary)** por período;
- simular **carteira com compras em BRL**, calculando quantidade pelo preço de fechamento do dia da compra (ou próximo disponível);
- exibir **P&L por ativo**, **alocação** e **métricas de risco** (retorno, volatilidade anualizada, máx. drawdown).

## Tecnologias
- React + TypeScript + Vite
- Tailwind CSS
- Recharts
- lucide-react (ícones)

## Rodando o projeto
```bash
npm i
npm run dev
```

> **Obs.:** a API usada é pública, não há autenticação. Opcionalmente você pode setar `VITE_API_BASE` em `.env`.

## Variáveis de ambiente
Crie um `.env` (ou use `.env.example`) se quiser customizar:
```
VITE_API_BASE=https://www.mercadobitcoin.net/api
# SERVER_CACHE_SECONDS=900
```

## Principais telas/funcionalidades
- **Cards do ativo**: último, máximo, mínimo, volume (com tooltips).
- **Gráfico de fechamento diário (close)** do ativo no período.
- **Carteira (compras em BRL)**: informe ativos, data da compra e valor em BRL. Inputs com formato monetário pt-BR.
- **Métricas da carteira**: Valor inicial (soma dos aportes), Valor atual, Retorno no período, Vol. anualizada, Máx. Drawdown.
- **Valor da carteira no tempo** (linha).
- **Alocação por ativo** (pizza colorida).
- **P&L por ativo** (tabela com totais).

## Melhorias de qualidade adicionadas
- Componentização (arquitetura `src/components/*`).
- **Persistência** das compras (`localStorage`).
- **Validação** do período (start <= end) com disable de botões.
- **Loading states** em botões (Buscar/Atualizar).
- **Empty states** amigáveis quando não há dados.
- **Tooltips** explicativos em cards, tabela e campos da carteira.
- Acessibilidade básica (`aria-label` em botões de ação e ícones).

## Limitações conhecidas
- `day-summary` depende de preços diários; feriados e dias sem negociação podem gerar "buracos". O app usa o **próximo dia com preço** para converter BRL em quantidade.
- A API pública pode ter **rate limits**; para uso intenso, considere um **proxy com cache**.

## Estrutura
```
src/
├─ App.tsx
├─ main.tsx
├─ styles.css
└─ components/
   ├─ AllocationChart.tsx
   ├─ ChartPortfolio.tsx
   ├─ ChartPrice.tsx
   ├─ Filters.tsx
   ├─ InfoIcon.tsx
   ├─ MetricCard.tsx
   ├─ PLTable.tsx
   ├─ PortfolioMetrics.tsx
   ├─ TransactionsEditor.tsx
   └─ utils.ts
```

## Licença
Uso livre para fins de teste/técnico.
