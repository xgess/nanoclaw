# NanoClaw

Personal Claude assistant connected via Keybase. Fork of [NanoClaw](https://github.com/qwibitai/nanoclaw) with WhatsApp replaced by Keybase and containers removed for simplicity.

## Quick Context

Single Node.js process. Listens for Keybase messages via `keybase chat api-listen`, runs Claude Agent SDK queries directly on the host, sends responses back via `keybase chat api`.

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Main entry: message loop, orchestration |
| `src/keybase.ts` | Keybase auth, listen, send |
| `src/agent.ts` | Claude Agent SDK query runner |
| `src/config.ts` | Environment variable configuration |
| `src/db.ts` | SQLite message persistence |
| `src/types.ts` | TypeScript interfaces |
| `src/logger.ts` | Pino logging |

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `KEYBASE_USERNAME` | Keybase bot username |
| `KEYBASE_PAPERKEY` | Keybase paper key for `oneshot` auth |
| `KEYBASE_CHANNEL` | Channel name to listen on (e.g. `user1,user2`) |
| `KEYBASE_ALLOW_FROM` | Only process messages from this username |
| `ASSISTANT_NAME` | Bot display name (default: `Claude`) |

## Development

```bash
npm run dev          # Run with hot reload
npm run build        # Compile TypeScript
npm run typecheck    # Type check without emitting
```
