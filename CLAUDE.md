# CLAUDE.md — ClearSet

## What this is
ClearSet is a privacy-first strength-training system. **This repo is the app** — the
software spine the whole system runs on. The core loop: the app prescribes each set
(weight × reps) from a structured program, the user confirms or corrects what they
actually lifted, it auto-logs and progresses the plan, and it speaks the next set
aloud. **"Predict → confirm."**

Hardware (a wrist band for rep-counting, heads-up glasses) comes later and is
**explicitly OUT OF SCOPE** in this repo. The app is built to work fully on a phone by
itself; hardware makes it better, never mandatory.

## The wedge (why this exists)
Most logging apps make you type every set. Most "smart" fitness apps need a camera.
ClearSet predicts the weight from your program, so logging a set is one tap — and it
**never needs a camera or microphone**. Hold that line: no feature may require
*recording* the user. (Audio *out* — speaking cues — is fine. Audio *in* — the mic —
is out of scope in this repo.)

## v1 SCOPE — build ONLY this
A user can: sign in; pick or define a program; run today's workout set-by-set (see the
prescribed weight & reps); confirm or edit each set with one tap; hear the next set /
rest announced via on-device text-to-speech; and see their history plus simple
progression. **That is the entire v1.** Nothing more.

## DO NOT build yet (out of scope — do not add without an explicit instruction)
- No subscription, paywall, or billing
- No "8 dimensions," wellness pillars, Circles, or any social features
- No heads-up-display mode, band, or hardware / BLE integration
- No microphone, voice input, or audio *recording* (text-to-speech output only)
- No AI chat / coach, no LLM calls
- No Apple Health / Google Health sync
- No custom native modules
If a requested change touches anything on this list, **STOP and ask** before proceeding.

## Stack
- **React Native + Expo, TypeScript.** Develop on Windows; test on a phone via the Expo
  Go app; build iOS later via EAS cloud build (no Mac required).
- **Supabase**: Postgres (data), Auth (passwordless email one-time codes — OTP;
  magic-link deep links deferred, see Conventions), Row-Level Security ON for every
  table from day one.
- **expo-speech** for text-to-speech set cues (output only).
- Server state via **React Query**; light local state via Zustand or context. **No Redux.**

## Data model (the spine)
Full schema + runnable SQL in **DATA_MODEL.md**. Summary: cross-cutting activity is
recorded as an `event` (the FitOS spine); the Train feature has its own domain tables
(exercises, programs, program_days, workouts, sets). On completing a workout, also write
ONE `events` row (`event_type='workout_completed'`) so the spine is populated from day
one. Keep the event system minimal — do not over-design it yet.

## Commands
- `npm install`      — install dependencies
- `npx expo start`   — start dev server (scan the QR code with Expo Go)
- `npm run lint`     — lint (expo lint)
- `npm run typecheck` — `tsc --noEmit` (tests/jest deferred — see Conventions > Testing)
- DB schema / migrations live in `/supabase`

## Conventions
- TypeScript strict mode; never use `any`.
- Small, single-purpose components and functions.
- ALL database access goes through a typed data layer in `/lib/data`. Screens never
  call Supabase directly.
- Every table has RLS policies: a user can read and write only their own rows.
- Conventional commits, imperative mood.
- Plan before non-trivial edits; ship one working vertical slice at a time.
- **Auth:** Phase 0 uses email one-time codes (OTP via `signInWithOtp`/`verifyOtp`),
  NOT magic-link deep links — magic-link deep linking is unreliable in Expo Go. Same
  passwordless flow; swap to deep links in a later phase. Don't relitigate this.
- **Testing:** `npm test`/jest is deferred until `jest-expo` supports jest 30 (this
  machine's Node 26 breaks jest 29). Keep logic in pure functions under `/lib` so it
  stays unit-testable when the runner returns.

## Build phases (CURRENT: Phase 0 — stay here until told otherwise)
Full detail in **ROADMAP.md**.
- **Phase 0 (here):** the v1 loop above + spoken cues. Software only, ~$0.
- Phase 1 (later): rep-counting on a Bangle.js band (raw accelerometer over BLE).
- Phase 2 (later): HUD + voice on camera-less glasses (ENGO/Vuzix via MentraOS) +
  bone-conduction audio.
- Phase 3 (later): integrate band + glasses + app, end to end.
- Phase 4 (decision gate): ship as software on existing hardware, or commit to custom
  hardware + raise. Decide with data — not before.

## Why the order is software-first (read DECISIONS.md before arguing with it)
The loop's value is provable in software before a dollar of custom hardware. Hardware is
what creates the co-founder → VC → quit-the-day-job cascade; software doesn't. Prove
lifters want the loop cheaply, *then* earn the hardware. Do not reorder this without an
explicit decision.

## When you (Claude Code) get something wrong
After I correct you, add a one-line rule to "Conventions" or "DO NOT build yet" above so
the mistake does not repeat. This file is the project's accumulated memory.
