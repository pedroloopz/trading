# Painel de entrada manual

Painel de análise para perpétuos da BingX. Digite o ativo (XRP, NVDA, GOLD…) e ele busca os candles
públicos, calcula Estrutura + Liquidez + Ondas no navegador e mostra o veredito, a ficha da entrada
(stop, TP1/TP2/TP3, R:R e quantidade) e um gráfico limpo. Atualiza a cada 20 s.

**Não contém nem usa chaves de API, dados de conta ou ordens.** Só lê dados públicos de mercado.
Banca, risco e favoritos ficam guardados apenas no navegador de quem usa (localStorage), nunca no repositório.

## Como funciona

```
GitHub Pages (index.html)  →  Cloudflare Worker (worker/)  →  API pública da BingX
```

A BingX recusa pedidos vindos direto de outros sites. O Worker busca e devolve os dados, e só atende
pedidos vindos do próprio painel. Ele só aceita três rotas de leitura (`/contracts`, `/klines`, `/ticker`),
valida os parâmetros e guarda as respostas em cache por alguns segundos.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O painel inteiro (motor + interface) |
| `lightweight-charts.js` | Biblioteca de gráficos da TradingView (v4.2.3, licença Apache-2.0) |
| `worker/worker.js` | Código da ponte (Cloudflare Workers) |
| `worker/wrangler.jsonc` | Configuração do deploy automático da ponte pelo GitHub |

## Uso
- **Buscar:** digite o nome e toque em Abrir. Aceita `GOLD`, `XAU`, `OURO`, `NVDA`, `xrp`, `nikkei`…
- **Tempo gráfico:** 5m / 15m / 1h / 4h (estrutura em 1h/4h/1D, liquidez em 5m).
- **Favoritos**, **Copiar ordem** e **Risco e parâmetros** ficam salvos só no aparelho.

Ferramenta de análise. Não é recomendação de investimento.

## Instalar como app no celular
Abra o painel no Chrome do celular → menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).
No iPhone: Safari → Compartilhar → **Adicionar à Tela de Início**.
