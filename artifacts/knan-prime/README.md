# KNΛN PRIMƎ

Multi-model AI race app. Send a prompt and watch free OpenRouter models compete in parallel. The best response wins.

## Features

- **FAST mode** — 5 models race simultaneously (Gemini 2.0 Flash, Llama 4 Scout, DeepSeek V3, Qwen3 235B, Mistral Small 3.1)
- **PRIMƎ mode** — 11 models race simultaneously (all FAST models + Llama 4 Maverick, Nemotron 70B, Phi-4 Reasoning+, DeepSeek R1, Qwen3 30B, Gemma 3 27B)
- **Terminal Runner** — canvas mini-game plays during the race, auto-hides when done
- **Live streaming** — each model's response streams in real-time with colour-coded race cards
- **Winner** — longest coherent response is selected and shown in chat
- **Expandable results** — tap any response to compare all models

## Setup

1. Get a free API key at [openrouter.ai/keys](https://openrouter.ai/keys)
2. Open the app → tap the gear icon → paste your key → Save
3. Type a prompt and hit Send

Your API key is stored **only in your browser's `localStorage`** and is never sent anywhere except directly to OpenRouter.

## Stack

- React 18 + Vite 7
- TypeScript 5
- Plain CSS (no framework) — terminal/Matrix dark theme
- JetBrains Mono font
- Canvas API for the Terminal Runner game
- OpenRouter Streaming API (SSE)

## Architecture

**No backend.** The app is fully static — it calls OpenRouter directly from the browser.

```
src/
  App.tsx              — main app, race logic, all inline components
  index.css            — Matrix terminal dark theme
  lib/
    models.ts          — FAST_MODELS (5) and PRIME_MODELS (11), all :free
    openrouter.ts      — SSE streaming via fetch
  components/
    TerminalGame.tsx   — canvas runner game (auto-shows during race)
```

### Race logic

All models in the selected mode are streamed concurrently via `Promise.all`. Content is accumulated in plain JS `Map` objects (not React state) so there are no stale-closure or batching issues. React state is updated concurrently for display only. After all promises settle, the final `Map` values are used to select the winner.

## Development

```bash
# Install dependencies (pnpm workspace)
pnpm install

# Start dev server (requires PORT and BASE_PATH env vars — provided by Replit workflows)
pnpm --filter @workspace/knan-prime run dev

# Typecheck
pnpm --filter @workspace/knan-prime run typecheck

# Build
pnpm --filter @workspace/knan-prime run build
```

## Free models used

All models end with `:free` — no credit cost.

| Label | Model ID |
|-------|----------|
| GEMINI | `google/gemini-2.0-flash-exp:free` |
| LLAMA | `meta-llama/llama-4-scout:free` |
| DEEPSEEK | `deepseek/deepseek-chat-v3-0324:free` |
| QWEN | `qwen/qwen3-235b-a22b:free` |
| MISTRAL | `mistralai/mistral-small-3.1-24b-instruct:free` |
| MAVERICK | `meta-llama/llama-4-maverick:free` |
| NEMOTRON | `nvidia/llama-3.1-nemotron-70b-instruct:free` |
| PHI-4 | `microsoft/phi-4-reasoning-plus:free` |
| R1 | `deepseek/deepseek-r1:free` |
| QWEN-30 | `qwen/qwen3-30b-a3b:free` |
| GEMMA | `google/gemma-3-27b-it:free` |

## Telegram Mini App

The app is designed to run as a Telegram Mini App. It:
- Uses `100dvh` for the full viewport
- Is `user-scalable=no` to prevent zoom
- Is touch-optimised (the Terminal Runner uses `touchstart`)
- Has no external auth — just an API key in localStorage

To deploy as a TMA, host it as a static site and point BotFather's web app URL to the root.
