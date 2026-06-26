# ClearSet — Locked Decisions & Rationale

Why the product is shaped the way it is. Read this before proposing changes that reorder
the plan or expand scope — most of these were settled deliberately, and the reasons still
hold.

## The product
A privacy-first training system in three parts, bound by one loop:
1. **Camera-less HUD glasses** — monocular, glanceable, prescription-capable, with
   open-ear / bone-conduction audio and a mic. Shows *and says* the prescribed set.
2. **Wrist band** — IMU counts reps; PPG reads recovery HR (not during lifts); haptics;
   tap control; no screen.
3. **The app (this repo) — the brain** — predicts each set from the program; the band
   senses the reps; the user confirms by glance, voice, or tap.

Loop: **predict → sense → confirm.** Coaching runs on three redundant channels (visual
HUD, audio, haptic) so a loud gym never strands the user.

## The moat is the software + the system — NOT the glasses
Camera-less HUD glasses already exist as platforms (ENGO, Vuzix, Even Realities). We will
not out-engineer them on optics, and we shouldn't try. The defensible thing is the
purpose-built *training system* — predictive program engine + rep-counting band +
coaching app, bundled at a consumer price, which no one sells for strength training —
plus subscription lock-in. Build the intelligence; integrate or commoditize the hardware.

## The wedge is lifting; all-sports is the vision
Existing fitness HUDs are dashboards for cardio athletes. Strength training —
rep-counting, weight-prediction, in-set coaching — is the genuinely unserved gap. v1 ships
for lifters only. Architect the app extensibly so other sports plug in later (ingest from
whatever sensors a sport uses, render on whatever HUD), but do not try to serve every
sport on day one — that's the version that never ships. Expanding to all sports is, if
anything, a stronger argument to be the *software* layer rather than build single-sport
hardware.

## Software first — hardware is what creates the cascade
The loop's value is provable in software, on a phone, for ~$0. Custom hardware is what
triggers the **co-founder → VC → quit-the-day-job** cascade; software doesn't. So: prove
lifters want the loop cheaply, then earn the hardware. Demand proof comes *before* the
co-founder hunt — it's the recruiting magnet and the go/no-go switch. Do not reorder this.

## No camera, ever
The permanent privacy wedge: camera-less is what keeps the glasses gym- and
locker-room-legal (camera glasses get banned). A mic is acceptable in the hardware (voice
in), but **this app repo records nothing** — text-to-speech output only. A camera would
blow the wedge; never add one to the core product.

## Prescribe the weight; never sense it
Weight comes from the program, not a sensor. The band counts reps (IMU) and reads
recovery HR (PPG) — it does not try to measure load. Wrist HR during lifting is unreliable
by physics (motion artifact), which is why HR is a recovery / resting signal, not a
during-set one.

## Prototype hardware choices (Phases 1–2)
- **Band: Bangle.js 2 (~$100), not Mudra (~$249).** Both have an IMU, but Bangle gives
  guaranteed raw accelerometer access and your own code for a third of the price. The reps
  come from the IMU either way; Mudra's EMG is polish you don't need yet. (Mudra is the
  later option if EMG gestures / grip ever prove worth it.)
- **Control: a tap, not EMG.** The IMU tap already handles confirm / correct. EMG is
  over-built for the core job, and on the wrist it can only read forearm/grip — not the
  prime movers — so it can't sense the muscles you're actually training. Revisit only for
  grip-limited sports (e.g. climbing).
- **Glasses: ENGO / Vuzix camera-less HUD via MentraOS (~$300), not Meta Ray-Ban
  Display.** Meta now allows third-party apps and has great speakers, but it has a camera,
  so it can't test the gym / privacy wedge. Camera-less is the point.
- **Audio: bone-conduction headphones (~$100).** ENGO has no speaker; audio is just the
  app's TTS, so it plays through anything. Open-ear speakers are a cheap, easy add if/when
  we build our own glasses.

## Parked (do not start without an explicit decision)
EMG "gym mode," white-label band (ODM raw-data pathway), subscription / billing, recovery
dashboard, the wider Pillars / 8-dimensions / social layer, custom hardware of any kind.

## The recurring throughline
Every time the idea reaches for a bigger, more-defensible version, the honest answer is
the same: that's a different, harder company. The focused wedge — the training app, then
cheap hardware stand-ins, then a data-driven decision — is what you actually build. Prove
it cheap, then build it for real.
