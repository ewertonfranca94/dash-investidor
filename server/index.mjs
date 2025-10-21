import express from "express";
import cors from "cors";
import axios from "axios";
import morgan from "morgan";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const MB_BASE = "https://www.mercadobitcoin.net/api";
const cache = new Map(); // chave: `${symbol}_${y}_${m}_${d}`

// função auxiliar com cache
async function getDaySummary(symbol, y, m, d) {
  const key = `${symbol}_${y}_${m}_${d}`;
  if (cache.has(key)) return cache.get(key);

  const url = `${MB_BASE}/${symbol}/day-summary/${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}/`;
  try {
    const { data } = await axios.get(url);
    cache.set(key, data);
    return data;
  } catch (err) {
    if (err.response?.status === 404) {
      cache.set(key, null);
      return null;
    }
    throw err;
  }
}

// rota principal para o frontend chamar
app.get("/api/day-summary", async (req, res) => {
  try {
    const { symbol, start, end } = req.query;
    if (!symbol || !start || !end) {
      return res.status(400).json({ error: "Parâmetros obrigatórios: symbol, start, end" });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);
    const days = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d));
    }

    const results = [];
    for (const d of days) {
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = d.getDate();
      const ds = await getDaySummary(symbol, y, m, day);
      if (ds && ds.closing) {
        results.push({
          date: d.toISOString().slice(0, 10),
          close: Number(ds.closing),
          high: Number(ds.highest),
          low: Number(ds.lowest),
          volume: Number(ds.volume || ds.amount || 0),
        });
      }
    }

    res.json({ symbol, count: results.length, data: results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar dados", detail: err.message });
  }
});

// endpoint para limpar cache (opcional)
app.post("/api/clear-cache", (req, res) => {
  cache.clear();
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Server rodando em http://localhost:${PORT}`));
