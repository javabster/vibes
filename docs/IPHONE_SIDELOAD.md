# Loading Vibes onto iPhone

Three paths, simplest first. All work without App Store publishing.

---

## Path A — Expo Go (fastest for development, no Apple account needed)

Best for iterating daily. App runs inside Expo Go container, not standalone, but you get hot reload and full functionality except custom native code (we don't use any).

1. Install **Expo Go** from App Store on your iPhone.
2. On Mac:
   ```bash
   cd vibes
   npm install
   npm start
   ```
3. Metro bundler opens QR code in terminal / browser.
4. Open Camera app on iPhone, scan QR, tap notification to open in Expo Go. Or open Expo Go → Scan QR.
5. Must be same Wi-Fi network as Mac. If corporate network blocks, use tunnel:
   ```bash
   npm start -- --tunnel
   ```
6. Edit code, save, app reloads instantly.

Limitations: must keep Expo Go installed, must have Mac running Metro for dev builds, or use Expo's cloud tunnel. Good enough for personal daily use while building.

---

## Path B — Free Apple ID sideload via Xcode (standalone app, 7-day certificate)

Gives you a real home-screen icon, no Expo Go needed, works offline. Certificate expires after 7 days then you re-plug and rebuild — fine for personal use.

Prerequisites: Mac with Xcode installed from App Store (~12 GB download, one-time). Free Apple ID signed into Xcode.

Steps:

1. Install Xcode, open once to accept license and install components.
2. In Xcode → Settings → Accounts → + → Apple ID → sign in with free Apple ID.
3. Connect iPhone via USB cable. Trust computer on phone if prompted.
4. In vibes folder, generate native iOS project:
   ```bash
   cd vibes
   npx expo prebuild --clean --platform ios
   ```
   This creates an `ios/` folder with Xcode workspace. Commit .gitignore excludes it by default — add to .gitignore if not already.

5. Open workspace:
   ```bash
   open ios/vibes.xcworkspace
   ```
   Or in Xcode: File → Open → select `ios/vibes.xcworkspace`.

6. In Xcode left sidebar select project "vibes" → Targets → "vibes". Under Signing & Capabilities:
   - Team: select your Personal Team (free Apple ID).
   - Bundle Identifier: change to something unique like `com.yourname.vibes` (must be globally unique). Already set to `com.abbymitchell.vibes` in app.json — update app.json if you prefer your own.
   - Xcode auto-creates provisioning profile.

7. Top bar device selector → choose your connected iPhone (not simulator).

8. Product → Run (⌘R). First time: Xcode installs app, may fail with trust error. On iPhone go to Settings → General → VPN & Device Management → tap your Apple ID → Trust. Then Run again in Xcode.

9. App launches standalone. Unplug USB — it stays installed for 7 days. After expiry, plug back in and repeat step 8 to re-sign. Takes 30 seconds.

Tips:
- To update code: edit TS files, then in Xcode Product → Run again (or use `npx expo run:ios --device` from terminal after prebuild).
- Keep `ios/` folder in .gitignore — regenerate with `npx expo prebuild --clean` when native dependencies change.
- Background audio with screen locked requires adding UIBackgroundModes audio in app.json plugins — future enhancement.

---

## Path C — Paid Apple Developer Program $99/yr (smoothest long-term)

Same as Path B but certificate lasts 1 year not 7 days, plus you get TestFlight.

Option C1 — Xcode sideload same steps as Path B, but select paid team in Signing. Provisioning lasts 1 year.

Option C2 — EAS Build + TestFlight (no cable needed after setup):

1. Install EAS CLI and login:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Configure:
   ```bash
   cd vibes
   eas build:configure
   ```
   Choose iOS platform. This creates `eas.json`.

3. Update app.json already has `ios.bundleIdentifier`. Ensure it's unique.

4. Build in cloud:
   ```bash
   eas build --platform ios --profile preview
   ```
   First run walks through Apple credentials, creates certificates automatically. Choose ad-hoc or internal TestFlight distribution.

5. For TestFlight: `eas build --platform ios` then `eas submit --platform ios` to upload to App Store Connect. Then in App Store Connect web UI, add yourself as internal tester, install via TestFlight app. No App Store review needed for internal TestFlight.

6. App updates: bump version in app.json, re-run eas build.

EAS free tier includes limited builds per month — enough for personal use. Paid EAS tier removes limits.

---

## Recommended workflow

Start with **Path A (Expo Go)** to iterate on the UI quickly. Once you're happy with it, use **Path B (Xcode sideload)** for a standalone home-screen app. If re-signing every 7 days gets annoying, upgrade to the paid Apple Developer Program ($99/yr) and switch to **Path C** for 1-year signing and TestFlight.

All three paths work entirely locally — no GitHub push required.

---

## Troubleshooting

- **QR won't scan / can't connect**: same Wi-Fi? Try `npm start -- --tunnel` or `-- --localhost` then manual URL entry in Expo Go.
- **Xcode signing fails "No profiles"**: Bundle ID must be unique globally. Change `ios.bundleIdentifier` in app.json to e.g. `com.abbymitchell.vibes2`, then `npx expo prebuild --clean`.
- **Trust developer missing**: Settings → General → VPN & Device Management → your Apple ID → Trust. On iOS 16+ path is Settings → General → VPN & Device Management.
- **Beep no sound in silent mode**: We set `playsInSilentModeIOS: true` in audio config, but iPhone hardware silent switch still mutes some routes. Use volume up, or rely on haptics fallback which always works.
- **Timer stops when screen locks**: Expected in Expo Go dev mode. For standalone build, add background audio mode to app.json and enable Background Modes capability in Xcode for production-grade timer. Current version works best with screen on or auto-lock disabled during workout (Settings → Display → Auto-Lock → Never during workout).

---

## Security note

This is open source under MIT, with no proprietary or third-party IP. A personal Apple ID is used for signing, and no data leaves the device (AsyncStorage is local-only). Safe for personal open-source release.
