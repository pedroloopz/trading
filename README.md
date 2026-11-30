# Gemini Neon · Painel de entrada manual

Painel visual do bot Gemini Neon. Você digita o ativo (XRP, NVDA, GOLD, SOXL…) e ele busca os candles dos
perpétuos da BingX, roda o mesmo motor do bot (Estrutura + Liquidez + Ondas Pro, v5.3) e mostra:

- **Veredito** (A+ / B / C) com as 4 checagens
- **Ficha da entrada** calculada no preço ao vivo: stop, TP1/TP2/TP3, R:R de agora, quantidade 33/33/34 e risco em US$
- Gráfico limpo com a banda, os pools de liquidez mais próximos e os níveis do trade

Atualiza sozinho a cada 20 s. Só lê dados públicos: **não tem chave de API e não mexe na conta.**

## Como funciona

```
GitHub Pages (index.html)  →  Cloudflare Worker (worker/worker.js)  →  API pública da BingX
```

A BingX recusa pedidos vindos direto de outros sites, por isso o Worker no meio. Ele só aceita pedidos
de `https://pedroloopz.github.io`.

## Instalação (uma vez, dá para fazer pelo celular)

### 1. Ponte na Cloudflare (já feita: deploy automático pelo GitHub, pasta `worker/`)
1. Entre em **dash.cloudflare.com** (crie a conta grátis se não tiver).
2. Menu **Compute (Workers)** → **Workers & Pages** → **Create** → **Create Worker**.
3. Nome: `gemini-neon-ponte` → **Deploy**.
4. **Edit code** → apague tudo → cole o conteúdo de `worker/worker.js` → **Deploy**.
5. Copie o endereço que aparece (algo como `https://gemini-neon-ponte.SEU-NOME.workers.dev`).

### 2. Ligar o GitHub Pages
1. No repositório: **Settings** → **Pages**.
2. **Source:** Deploy from a branch → **Branch:** `main` / `/ (root)` → **Save**.
3. Em 1–2 min o painel fica em `https://pedroloopz.github.io/trading/`.

### 3. Pronto
A ponte já está em `https://gemini-neon-ponte.pedroloopz.workers.dev` e vem configurada no painel.
Se um dia mudar o endereço, troque em **Risco e parâmetros → Ponte BingX**.

## Uso
- **Buscar:** digite o nome e toque em Abrir. Aceita `GOLD`, `XAU`, `OURO`, `NVDA`, `xrp`, `nikkei`…
- **Tempo gráfico:** 5m / 15m / 1h / 4h. Igual ao bot: estrutura em 1h/4h/1D e liquidez sempre em 5m.
- **Favoritos:** a fileira de botões embaixo do nome. "Adicionar aos favoritos" fixa o ativo aberto.
- **Copiar ordem:** gera uma linha com direção, entrada, stop, TPs, quantidade e risco.
- **Risco e parâmetros:** banca, risco por trade, alavancagem, máx. de trades e os parâmetros das ondas.
  Use os mesmos do `.env` do bot para ver os mesmos níveis.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O painel inteiro (motor + interface) |
| `lightweight-charts.js` | Biblioteca de gráficos (TradingView, v4.2.3) |
| `worker/worker.js` | Código da ponte para colar na Cloudflare |
