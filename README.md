# Vibes

A personal, vibe-coded toolkit for iPhone — a small collection of utilities I find useful in my daily life. It's built to be extensible: each tool is a self-contained screen, so adding a new one is a two-step process.

The first tool is an **interval timer** for home workouts.

## Tools

- **Interval Timer** ⏱️ — build and save custom HIIT workouts: set the number of rounds and the rest duration, then add exercises each with their own duration. The timer beeps (with a haptic fallback) on every exercise ↔ rest transition. Ships with a sample workout and an exercise directory of ~30 movements with form cues.

## Tech stack

- Expo SDK 54 + React Native 0.81 + React 19 + TypeScript (strict)
- Expo Router for file-based navigation
- AsyncStorage for local persistence
- `expo-av` for the beep, `expo-haptics` for the vibration fallback
- No backend, no analytics, no network calls — fully offline, all data stays on device

## Getting started

Prerequisites: Node 18+ and npm. For running on a simulator/device you'll also want Xcode (iOS) and/or the Expo Go app on your phone.

```bash
git clone <your-fork-url> vibes
cd vibes
npm install
npm start
```

Then scan the QR code with the Expo Go app, or press `i` for the iOS simulator / `a` for Android / `w` for web.

## Loading onto your iPhone

See **[docs/IPHONE_SIDELOAD.md](docs/IPHONE_SIDELOAD.md)** for a full step-by-step. It covers:

- **Expo Go** — instant, no Apple account needed, best for iterating
- **Free Apple ID sideload via Xcode** — standalone app, 7-day signing
- **Paid Apple Developer ($99/yr) via EAS Build + TestFlight** — 1-year signing, smoothest long-term

## Interval timer usage

- Home screen → **Interval Timer**.
- Select a workout and tap **START**. A beep marks each exercise ↔ rest transition.
- **+ New** to create a workout: name it, set the number of rounds and the rest duration, then add exercises — each with its own duration in seconds. Use **Quick add from directory** to pull in movements with prefilled form cues.
- **Edit** an existing workout (or delete it) from its card.
- **Browse Exercise Library** for form cues across strength, cardio, core, and mobility movements.

A sample workout is seeded on first launch so there's something to run immediately. Workouts are stored locally via AsyncStorage; deleting them all re-seeds the sample.


## Development

The project layout and how to add a new tool live in **[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)**.

## License

[MIT](LICENSE) © 2026 Abby Mitchell.
