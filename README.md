# NanoClaw

Personal Claude assistant connected via Keybase. Fork of [NanoClaw](https://github.com/qwibitai/nanoclaw) with WhatsApp replaced by Keybase and containers removed for simplicity.

## Prerequisites

- Node.js 22+
- [Keybase CLI](https://keybase.io/download) installed and in PATH
- [Claude Code](https://claude.ai/download) authenticated via `claude login` (Max subscription)

## Setup

```bash
npm install
npm run build
```

Set environment variables:

```bash
export KEYBASE_USERNAME="your-keybase-username"
export KEYBASE_PAPERKEY="your paper key words here"
export KEYBASE_CHANNEL="username1,username2"    # channel to listen on
export KEYBASE_ALLOW_FROM="username1"           # only process messages from this user
```

Run:

```bash
npm start
```

For development with hot reload:

```bash
npm run dev
```

## How It Works

1. Authenticates with Keybase via `keybase oneshot`
2. Listens for messages via `keybase chat api-listen`
3. Filters messages by channel and sender
4. Runs Claude Agent SDK queries directly on the host
5. Sends responses back via `keybase chat api`

Message history is persisted in SQLite (`store/messages.db`). Agent sessions are preserved across restarts for conversation continuity.

## License

MIT
