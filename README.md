# AI Chat API

Backend of pedroduartek.com: website chat, streaming chat and contact email.
It is a TypeScript Cloudflare Worker, and the chat runs Llama 3.1 8B on Workers AI.
Everything fits in the Cloudflare free plan.

The first version, a self-hosted .NET 10 API with Ollama, is at the tag `dotnet-ollama`.

## Endpoints

- `GET /` returns basic service metadata.
- `GET /health` returns a simple readiness response.
- `POST /chat` returns one answer: `{ "message": "..." }` gives `{ "answer": "..." }`.
- `POST /chat/stream` streams the answer as Server-Sent Events.
- `POST /email` verifies Cloudflare Turnstile and sends the contact email.

## Commands

```bash
npm install
npm run check    # types and tests
npm run dev      # local server; the chat still calls Workers AI
npm run deploy   # check, then publish to api.pedroduartek.com
```

## Where things are

- `src/knowledgeBase.ts`: the facts the chat may use. Edit and deploy.
- `src/chat.ts`: prompt, model call and answer cleanup.
- `src/email.ts`, `src/smtp.ts`: contact email.
- `src/rateLimit.ts`: exact limits per visitor.
- `wrangler.jsonc`: model, limits and settings.

## Limits

| Path | Per visitor |
| --- | --- |
| `/chat` | 12 per minute |
| `/chat/stream` | 4 per minute |
| both chat paths | 100 per day |
| `/email` | 3 per hour |
| all paths | about 100 per minute |

Workers AI gives 10,000 neurons a day for free, about 1,000 questions. After that the chat
answers with a "daily limit" message until 00:00 UTC. Nothing is charged on the free plan.

## Secrets

Set with `npx wrangler secret put <name>`: `TURNSTILE_SECRET_KEY`, `SMTP_USER`, `SMTP_KEY`,
`EMAIL_TO`, and for Grafana Loki `GRAFANA_LOKI_URL`, `GRAFANA_LOKI_USER`, `GRAFANA_LOKI_API_KEY`.

## License

Proprietary. All rights reserved. See [LICENSE](LICENSE).
