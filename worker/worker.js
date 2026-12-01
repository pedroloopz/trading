// Ponte Gemini Neon -> BingX (Cloudflare Worker)
// Só LEITURA de dados públicos de mercado. Sem chave de API, sem acesso à conta.
// A BingX recusa pedidos feitos direto de outros sites; este Worker busca e devolve com CORS liberado
// apenas para o seu GitHub Pages.

const ALLOWED_ORIGINS = ["https://pedroloopz.github.io"];
const BINGX = "https://open-api.bingx.com";
const ROUTES = {
  "/contracts": { path: "/openApi/swap/v2/quote/contracts", params: [], ttl: 3600 },
  "/klines": { path: "/openApi/swap/v3/quote/klines", params: ["symbol", "interval", "limit"], ttl: 10 },
  "/ticker": { path: "/openApi/swap/v2/quote/ticker", params: ["symbol"], ttl: 5 },
  "/premium": { path: "/openApi/swap/v2/quote/premiumIndex", params: ["symbol"], ttl: 60 },
};
const INTERVALS = new Set(["1m", "5m", "15m", "30m", "1h", "4h", "1d"]);

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "GET") return json({ error: "Só GET" }, 405, cors);
    // Só o painel usa a ponte: pedido sem a origem certa (curl, bots, outros sites) é recusado
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Origem não permitida" }, 403, cors);

    const url = new URL(req.url);
    const route = ROUTES[url.pathname];
    if (!route) return json({ error: "Não encontrado" }, 404, cors);

    // Valida parâmetros (nada de repassar texto livre para a BingX)
    const q = new URLSearchParams();
    for (const k of route.params) {
      const v = url.searchParams.get(k);
      if (v == null) continue;
      if (k === "symbol" && !/^[A-Z0-9]{1,40}-(USDT|USDC)$/.test(v)) return json({ error: "symbol inválido" }, 400, cors);
      if (k === "interval" && !INTERVALS.has(v)) return json({ error: "interval inválido" }, 400, cors);
      if (k === "limit" && !(+v >= 1 && +v <= 1440)) return json({ error: "limit inválido" }, 400, cors);
      q.set(k, v);
    }

    const target = `${BINGX}${route.path}${q.toString() ? "?" + q : ""}`;
    const cache = caches.default;
    const key = new Request(target);
    let res = await cache.match(key);
    if (!res) {
      const up = await fetch(target, { headers: { "User-Agent": "gemini-neon-painel" } });
      if (!up.ok) return json({ error: `BingX respondeu ${up.status}` }, 502, cors);
      res = new Response(await up.text(), {
        headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${route.ttl}` },
      });
      ctx.waitUntil(cache.put(key, res.clone()));
    }
    const out = new Response(res.body, res);
    out.headers.set("X-Content-Type-Options", "nosniff");
    Object.entries(cors).forEach(([k, v]) => out.headers.set(k, v));
    return out;
  },
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...cors } });
}
