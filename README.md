# GASHA ጋሻ

Amharic-first digital safety and collective advocacy platform for women in Ethiopia.

## Layout

- `apps/web` - the React + Vite PWA (Phase 1 in progress)
- `design/` - logo and brand assets

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm lint
pnpm test
pnpm i18n:check   # fails if am.json and en.json keys differ
```

Mock API is on by default in development (`VITE_USE_MOCKS=true`).
