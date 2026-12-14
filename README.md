# Voo Certo — como subir na nuvem

## O que é cada coisa

- `public/index.html` — o app (o mesmo arquivo que você usa offline)
- `netlify/functions/decea.js` — intermediário que consulta o DECEA. Ele existe
  porque o navegador não pode chamar a API do DECEA direto, e porque assim a sua
  chave fica no servidor em vez de dentro do HTML publicado.
- `netlify.toml` — diz à Netlify o que publicar e onde estão as funções.

## Passo a passo

1. **Peça as chaves ao DECEA** (sem elas o app não consulta nada):
   - AISWEB: site do AISWEB → Publicações → API-AISWEB → preencher o formulário.
     Você recebe por e-mail a `ApiKey` e a `ApiPass`.
   - REDEMET (METAR e TAF): api-redemet.decea.mil.br/cadastro-api
     Você recebe a `api_key`.

2. **Crie a conta na Netlify** em netlify.com e, no painel, escolha
   "Add new site" → "Deploy manually".

3. **Arraste a pasta** `nuvem` inteira para a área de upload.
   - Se preferir por Git: suba a pasta num repositório e conecte em
     "Import an existing project".

4. **Configure as chaves** em Site settings → Environment variables:
   - `AISWEB_KEY` = sua ApiKey
   - `AISWEB_PASS` = sua ApiPass
   - `REDEMET_KEY` = sua api_key
   Depois de salvar, faça um novo deploy para as variáveis entrarem em vigor.

5. **Use as consultas** (troque SBBI pelo ICAO desejado):
   - ROTAER: `https://SEU-SITE.netlify.app/api/decea?tipo=rotaer&icao=SBBI`
   - Cartas: `...?tipo=cartas&icao=SBBI`
   - METAR:  `...?tipo=metar&icao=SBBI,SBCT`
   - TAF:    `...?tipo=taf&icao=SBBI`

6. **O app** fica em `https://SEU-SITE.netlify.app`.

## Limites que valem saber

- O app na nuvem **depende de internet** para consultar. Sem rede, ele continua
  funcionando com os dados que você já tem gravados (SBBI e SBCT).
- Eu **não testei** estas chamadas contra a API do DECEA: não tenho as chaves.
  Se alguma devolver erro, me mande a resposta e eu ajusto o formato.
- As regras de uso e os limites de consulta são do DECEA, não meus.
