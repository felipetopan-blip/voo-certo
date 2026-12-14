// Voo Certo — servidor para o Render
// Serve o app e faz as consultas ao DECEA. As chaves ficam aqui, no servidor,
// nunca dentro do HTML publicado.

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const AISWEB = "https://api.decea.mil.br/aisweb/";
const REDEMET = "https://api-redemet.decea.mil.br";

// Serve o app de onde ele estiver: na raiz do repositorio ou em public/.
// Assim nao e preciso criar pasta nenhuma no GitHub.
app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, "public")));

// Qualquer endereco desconhecido devolve o app (menos as rotas /api).
app.get(/^\/(?!api\/).*/, (req, res) => {
  const fs = require("fs");
  const raiz = path.join(__dirname, "index.html");
  const pub = path.join(__dirname, "public", "index.html");
  const alvo = fs.existsSync(raiz) ? raiz : pub;
  res.sendFile(alvo, (err) => {
    if (err) res.status(404).send("index.html nao encontrado no repositorio");
  });
});

// ---- ROTAER ----
app.get("/api/rotaer", async (req, res) => {
  const key = process.env.AISWEB_KEY;
  const pass = process.env.AISWEB_PASS;
  if (!key || !pass) return res.status(500).json({ erro: "chave do AISWEB nao configurada" });
  const icao = String(req.query.icao || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  if (icao.length !== 4) return res.status(400).json({ erro: "informe um ICAO de 4 letras" });
  try {
    const r = await fetch(AISWEB + "?apiKey=" + key + "&apiPass=" + pass + "&area=rotaer&icao=" + icao);
    const bruto = await r.text();
    res.set("Cache-Control", "public, max-age=300").json({ icao, bruto });
  } catch (e) {
    res.status(502).json({ erro: "falha na consulta", detalhe: String(e.message || e) });
  }
});

// ---- cartas (onde ficam as saidas) ----
app.get("/api/cartas", async (req, res) => {
  const key = process.env.AISWEB_KEY;
  const pass = process.env.AISWEB_PASS;
  if (!key || !pass) return res.status(500).json({ erro: "chave do AISWEB nao configurada" });
  const icao = String(req.query.icao || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  try {
    const r = await fetch(AISWEB + "?apiKey=" + key + "&apiPass=" + pass + "&area=cartas&icao=" + icao);
    const bruto = await r.text();
    res.set("Cache-Control", "public, max-age=300").json({ icao, bruto });
  } catch (e) {
    res.status(502).json({ erro: "falha na consulta", detalhe: String(e.message || e) });
  }
});

// ---- METAR ----
app.get("/api/metar", async (req, res) => {
  const k = process.env.REDEMET_KEY;
  if (!k) return res.status(500).json({ erro: "chave da REDEMET nao configurada" });
  const icao = String(req.query.icao || "").toUpperCase().replace(/[^A-Z,]/g, "").slice(0, 40);
  if (!icao) return res.status(400).json({ erro: "informe o ICAO" });
  try {
    const r = await fetch(REDEMET + "/mensagens/metar/" + icao + "?api_key=" + k);
    const bruto = await r.text();
    res.set("Cache-Control", "public, max-age=120").json({ icao, bruto });
  } catch (e) {
    res.status(502).json({ erro: "falha na consulta", detalhe: String(e.message || e) });
  }
});

// ---- TAF ----
app.get("/api/taf", async (req, res) => {
  const k = process.env.REDEMET_KEY;
  if (!k) return res.status(500).json({ erro: "chave da REDEMET nao configurada" });
  const icao = String(req.query.icao || "").toUpperCase().replace(/[^A-Z,]/g, "").slice(0, 40);
  try {
    const r = await fetch(REDEMET + "/mensagens/taf/" + icao + "?api_key=" + k);
    const bruto = await r.text();
    res.set("Cache-Control", "public, max-age=600").json({ icao, bruto });
  } catch (e) {
    res.status(502).json({ erro: "falha na consulta", detalhe: String(e.message || e) });
  }
});

app.listen(PORT, () => console.log("Voo Certo na porta " + PORT));
