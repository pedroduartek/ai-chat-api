# AI Chat API

Backend of pedroduartek.com: website chat, streaming chat and contact email.
It is a TypeScript Cloudflare Worker, and the chat runs Gemma 4 on Workers AI,
with Llama 3.3 as backup when it fails or is slow.
Everything fits in the Cloudflare free plan.

The first version, a self-hosted .NET 10 API with Ollama, is at the tag `dotnet-ollama`.

## Endpoints

- `GET /` returns basic service metadata.
- `GET /health` returns a simple readiness response.
- `POST /chat` returns one answer: `{ "message": "..." }` gives `{ "answer": "..." }`. An optional `history`
  list of `{ "role": "user" | "assistant", "content": "..." }` gives it the last messages.
- `POST /chat/stream` takes the same body and streams `{ "token" }` events, then
  `{ "done": true, "answer" }` with the checked answer.
- `POST /email` verifies Cloudflare Turnstile and sends the contact email.

## Commands

```bash
npm install
npm run check    # types and tests
npm run eval     # asks the real model a fixed set of questions; needs CLOUDFLARE_ACCOUNT_ID
npm run dev      # local server; the chat still calls Workers AI
npm run deploy   # check, then publish to api.pedroduartek.com
```

## Where things are

- `src/knowledge.ts`: reads the facts from https://www.pedroduartek.com/chat-knowledge.json, which the
  website builds from its own content. `src/knowledge.json` is a copy for when the website is down.
- `eval/run.ts`: the fixed questions. Run it before changing the model, the prompt or the facts.
- `src/chat.ts`: prompt, model call and answer cleanup.
- `src/email.ts`, `src/smtp.ts`: contact email.
- `src/rateLimit.ts`: exact limits per visitor.
- `wrangler.jsonc`: model, limits and settings.

## Limits

| Path | Per visitor |
| --- | --- |
| `/chat` and `/chat/stream` | 12 per minute, 100 per day |
| `/email` | 3 per hour |
| all paths | about 100 per minute |

Workers AI gives 10,000 neurons a day for free, about 270 questions. After that the chat
answers with a "daily limit" message until 00:00 UTC. Nothing is charged on the free plan.

## Secrets

Set with `npx wrangler secret put <name>`: `TURNSTILE_SECRET_KEY`, `SMTP_USER`, `SMTP_KEY`,
`EMAIL_TO`, and for Grafana Loki `GRAFANA_LOKI_URL`, `GRAFANA_LOKI_USER`, `GRAFANA_LOKI_API_KEY`.

## License

Proprietary. All rights reserved. See [LICENSE](LICENSE).
