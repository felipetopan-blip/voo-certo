// Intermediário das APIs do DECEA.
// Roda na Netlify, guarda as chaves no servidor e devolve só o que o app precisa.
// A chave NUNCA vai para o HTML publicado.

const AISWEB = "https://api.decea.mil.br/aisweb/";
const REDEMET = "https://api-redemet.decea.mil.br";

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  const tipo = (q.tipo || "").toLowerCase();

  // as chaves vêm das variáveis de ambiente da Netlify, não do código
  const apiKey = process.env.AISWEB_KEY;
  const apiPass = process.env.AISWEB_PASS;
  const redKey = process.env.REDEMET_KEY;

  const json = (obj, code) => ({
    statusCode: code || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
    body: JSON.stringify(obj),
  });

  try {
    if (tipo === "rotaer") {
      if (!apiKey || !apiPass) return json({ erro: "chave do AISWEB nao configurada" }, 500);
      const icao = String(q.icao || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      if (icao.length !== 4) return json({ erro: "informe um ICAO de 4 letras" }, 400);
      const url = `${AISWEB}?apiKey=${apiKey}&apiPass=${apiPass}&area=rotaer&icao=${icao}`;
      const r = await fetch(url);
      const txt = await r.text();
      return json({ icao, bruto: txt });
    }

    if (tipo === "cartas") {
      if (!apiKey || !apiPass) return json({ erro: "chave do AISWEB nao configurada" }, 500);
      const icao = String(q.icao || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      const url = `${AISWEB}?apiKey=${apiKey}&apiPass=${apiPass}&area=cartas&icao=${icao}`;
      const r = await fetch(url);
      const txt = await r.text();
      return json({ icao, bruto: txt });
    }

    if (tipo === "metar" || tipo === "taf") {
      if (!redKey) return json({ erro: "chave da REDEMET nao configurada" }, 500);
      const loc = String(q.icao || "").toUpperCase().replace(/[^A-Z,]/g, "").slice(0, 40);
      if (!loc) return json({ erro: "informe o ICAO" }, 400);
      const url = `${REDEMET}/mensagens/${tipo}/${loc}?api_key=${redKey}`;
      const r = await fetch(url);
      const txt = await r.text();
      return json({ icao: loc, bruto: txt });
    }

    return json({ erro: "tipo invalido. use rotaer, cartas, metar ou taf" }, 400);
  } catch (e) {
    return json({ erro: "falha na consulta", detalhe: String(e.message || e) }, 502);
  }
};
