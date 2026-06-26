# ClearSet (app)

The software spine of **ClearSet** — a privacy-first strength-training system. It
prescribes each set from your program, you confirm or correct it in one tap, it logs and
progresses, and it announces the next set aloud. No camera, no mic. Works entirely on a
phone; hardware comes later.

This repo is **Phase 0** only: the run-a-workout-and-log loop. See:
- `CLAUDE.md` — the build brief and scope guardrails
- `ROADMAP.md` — the full phased plan
- `DATA_MODEL.md` — the database schema (with SQL)
- `DECISIONS.md` — the locked product decisions and the reasons behind them

## Prerequisites
- **Node.js 18+** and npm
- The **Expo Go** app on your phone (iOS or Android) for testing
- A free **Supabase** account (a project URL + anon key)
- Works on **Windows** — no Mac required (iOS builds happen later via EAS cloud build)

## Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and fill in:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
3. Apply the database schema: run the SQL from `DATA_MODEL.md` (stored in
   `/supabase/migrations`) against your Supabase project — via the SQL editor or the CLI.
4. Start the dev server: `npx expo start`
5. Scan the QR code with Expo Go.

## Project structure (target)
- `/app` — screens (Expo Router)
- `/lib/data` — typed data layer; the ONLY place that talks to Supabase
- `/lib/engine` — the program / progression engine (predicts the next set)
- `/lib/speech` — text-to-speech cue helpers (expo-speech)
- `/components` — small, single-purpose UI components
- `/supabase/migrations` — database schema
- `/types` — shared TypeScript types

## The loop (what Phase 0 delivers)
Sign in → pick or define a program → run today's workout set-by-set → see **and hear**
the prescribed set → confirm or edit each set in one tap → finish → see history + simple
progression.

## What this is NOT (yet)
No subscription, no social, no HUD / band / BLE, no microphone, no AI, no health sync.
See the "DO NOT build yet" list in `CLAUDE.md`.
