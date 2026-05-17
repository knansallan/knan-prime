# KNΛN PRIMƎ

Multi-model AI race app — send a prompt and watch free OpenRouter models compete in parallel. The best response wins.

## Run & Operate

- Workflow `artifacts/knan-prime: web` — Vite dev server for the frontend
- `pnpm --filter @workspace/knan-prime run typecheck` — typecheck the app
- No backend needed — the frontend calls OpenRouter directly

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite, plain CSS (no Tailwind), JetBrains Mono font
- No backend, no DB — pure client-side app
- All API calls go directly to `https://openrouter.ai/api/v1/chat/completions`

## Where things live

```
artifacts/knan-prime/
  src/
    App.tsx              — main app, race logic, all inline components
    index.css            — complete Matrix terminal dark theme
    lib/
      models.ts          — FAST_MODELS (5) and PRIME_MODELS (12), all :free
      openrouter.ts      — SSE streaming via fetch
    components/
      TerminalGame.tsx   — canvas runner game (auto-shows during race)
```

## Architecture decisions

- No backend: OpenRouter is called directly from the browser with the user's own API key
- API key stored in `localStorage` only — never sent anywhere except OpenRouter
- Race state uses `useRef` (modelResultsRef) alongside `useState` to avoid stale closures in concurrent async generators
- Winner = model with the longest successful response (simple length heuristic)
- Terminal Runner game appears when `isRacing=true` via CSS height transition, auto-hides when all models finish
- Mode toggle (FAST / PRIMƎ) stored in `localStorage`

## Product

- **FAST mode**: 5 models race in parallel (Gemini Flash, Llama 4 Scout, DeepSeek V3, Qwen3 235B, Mistral Small)
- **PRIMƎ mode**: 12 models race in parallel (all FAST + Llama 4 Maverick, Nemotron 70B, Phi-4, DeepSeek R1, Qwen3 30B, R1T Chimera, DeepHermes)
- Live streaming race cards show each model's output as it streams
- Terminal Runner mini-game plays during the race (tap to jump)
- Expandable race results panel on assistant messages
- Stop button aborts all in-flight requests

## User preferences

- Free models only (all model IDs end with `:free`)
- Mobile-first, Telegram Mini App ready
- Matrix terminal aesthetic: black bg (#050505), green (#00ff41), JetBrains Mono

## Gotchas

- The `modelResultsRef` must be kept in sync with `setModelResults` to safely read the latest content in async callbacks
- Vite dev server binds to `PORT` env var (set by workflow config)
- Do NOT add a proxy — OpenRouter supports CORS from browsers directly

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
