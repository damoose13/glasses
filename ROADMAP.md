# ClearSet — Roadmap

The strategy is settled; this is the build sequence. Software first, then cheap hardware
stand-ins, with a real decision gate before any custom hardware. Costs are out-of-pocket
for prototyping, not unit COGS.

**Prove the loop in software → prove rep-counting on a cheap band → prove the HUD on
camera-less glasses → integrate → decide.**

---

## Phase 0 — The app spine (software only) ← YOU ARE HERE
**Cost: ~$0. Goal: prove the predict→confirm loop beats phone logging, with zero hardware.**

The phone is the whole product in this phase. Everything else plugs into what you build
here. Each session below is one working vertical slice.

1. **Scaffold + auth.** Expo + TypeScript app, Supabase auth (email magic link), the data
   layer in `/lib/data`, RLS on. A user can sign in and reach an empty home screen.
2. **Schema + seed a program.** Apply `DATA_MODEL.md`. Seed one real program (e.g. a
   3-day full-body linear progression). A user can view the program and today's workout.
3. **Run-a-workout loop.** Screens: Today → Active set (prescribed weight × reps) → Rest
   (timer + next-set preview) → Summary. Confirm a set with one tap; auto-log to `sets`.
   Write the `workout_completed` event on finish.
4. **Correction + history.** One-tap edit of actual weight / reps. A History screen
   listing past workouts; tap one to see its sets.
5. **Progression engine.** Rules-based: read last session's actuals, apply the
   `weight_rule` to prescribe next time (e.g. +5 lb if all target reps were hit). This is
   the "predict" half of the loop.
6. **Spoken cues (TTS).** expo-speech announces the set and rest ("Next set: 185 for 5."
   "Rest 90 seconds." "Logged — 5 reps."). Output only, no mic. Tests whether voice cues
   feel good *before* any glasses exist.

**Validation gate:** ~10 lifters complete 8+ real workouts on the phone, 80%+ of sets
logged without opening anything else, corrections under ~3 seconds, and they say it beats
their current logging. If this fails, no hardware would have saved it — fix the loop.

---

## Phase 1 — Rep-counting on a Bangle.js band
**Cost: ~$100 (Bangle.js 2). Goal: count reps from the wrist with raw data and your own code.**

- Bangle.js 2 (Nordic nRF52840, Kionix KX022 accelerometer, BLE, IP67). Develop in
  JavaScript from a Windows browser (Chrome / Edge — Web Bluetooth).
- Read the raw accelerometer; build peak-detection rep counting; start with a few
  movements (curl, press, squat).
- Stream rep events to the app over BLE so the count auto-fills the set instead of a tap.

**First build session:** read the accelerometer, log yourself doing 10 reps, and look at
the waveform. That one graph tells you whether rep-counting is easy or hard.

**Validation gate:** acceptable rep accuracy across a handful of movements. It won't be
perfect — that's why the one-tap correction exists. Don't chase a flawless counter.

---

## Phase 2 — HUD + voice on camera-less glasses
**Cost: ~$400 (ENGO ~$300 + bone-conduction headphones ~$100). Goal: prove a glanceable
in-lens set display + spoken coaching beats reaching for the phone.**

- Camera-less monocular HUD: ENGO 2 (or Vuzix Z100), driven via MentraOS or the ActiveLook
  SDK. Push the current set / reps / rest timer to the lens.
- Audio: bone-conduction headphones for the spoken cues (ENGO has no speaker). Audio is
  just the app's TTS — it plays through anything.
- Camera-less is the point — it tests the actual gym/privacy wedge. (Meta Ray-Ban Display
  is an alternative for one-device HUD+voice, but it has a camera, so it can't test the
  wedge.)

**Validation gate:** the glanceable + spoken coaching is legible mid-session and people
prefer it to the phone.

---

## Phase 3 — Integrate
**Goal: the full loop on real (borrowed) hardware.**

Band counts reps → app predicts & logs → glasses show + headphones say the next set →
band/phone signals when rest ends. Test the whole arc with the phone never coming out.
Then put it on a handful of real lifters and watch retention.

---

## Phase 4 — Decision gate (NOT a build)
**Goal: let data choose the company.**

With real usage, decide:
- **Ship as software** on existing camera-less glasses + a white-label band — no hardware
  company, fastest path; or
- **Build custom hardware** (own camera-less glasses + band, bundled, subscription) — the
  higher-ceiling, defensible version, which triggers the co-founder → raise →
  leave-the-day-job cascade.

Do not build custom hardware before this gate. The demand proof from Phases 0–3 is what
makes that build fundable and recruitable.

---

## Later (parked — do not start without an explicit decision)
- EMG "gym mode" on the band (grip/forearm tracking, hands-free gestures) — a research
  probe, best for grip-limited sports like climbing; not v1.
- White-label band via an ODM (raw accelerometer access through the paid ODM pathway).
- Subscription / billing, recovery dashboard, the wider Pillars / 8-dimensions layer.
- Other sports plugged into the same app (ingest each sport's sensors, render on the HUD).
