# 💹 Dash Investidor — Conexão com API do Mercado Bitcoin

> **Simulação de carteira de investimentos com dados reais da API pública do Mercado Bitcoin.**
> Projeto desenvolvido para o teste técnico de integração com a B3 (adaptado para ambiente público).

---

![React](https://img.shields.io/badge/React-18.2-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🧭 **Visão geral**

Este projeto demonstra uma **integração real com a API pública do Mercado Bitcoin** para:
- consultar **cotações e preços de fechamento diário**;
- simular **carteira de ativos em reais (BRL)**;
- calcular métricas financeiras como **retorno, volatilidade anualizada e drawdown máximo**;
- exibir **gráficos interativos e composição da carteira**.

O foco é apresentar **boas práticas de arquitetura front-end e consumo de APIs financeiras.**

---

## 🖥️ **Preview**

<p align="center">
  <img src="https://github.com/ewertonfranca94/dash-investidor/assets/preview-example.png" alt="Preview da dashboard" width="800" />
</p>

> A interface mostra as métricas principais (último preço, máximo, mínimo, volume) e a evolução da carteira no tempo.

---

## ⚙️ **Funcionalidades**

✅ Consulta à API pública do Mercado Bitcoin (endpoint `/day-summary`)  
✅ Gráficos de fechamento diário e valor da carteira  
✅ Simulação de compras em BRL, com cálculo automático da quantidade de moedas  
✅ Cálculo de **P&L por ativo**, **retorno no período**, **volatilidade anualizada** e **máx. drawdown**  
✅ Tooltips informativos em todos os indicadores  
✅ Gráficos de **alocação de ativos (pizza)** e **valor da carteira (linha)**  
✅ **Persistência local** via `localStorage`  
✅ Validação de datas e botões com estado de carregamento  
✅ Layout responsivo, minimalista e limpo (Tailwind + Recharts)

---

## 🧩 **Arquitetura**

