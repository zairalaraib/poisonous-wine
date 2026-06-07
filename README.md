# Ten Mice

A Play-Store-ready Android puzzle game based on the classic "poisoned wine / binary search" riddle.

The app name is a single constant in `src/constants.ts`:
```ts
export const APP_NAME = 'Ten Mice'
```

---

## Local development

```bash
npm install
npm run dev          # Vite dev server at http://localhost:5173
npm test             # Vitest unit tests (engine math)
npm run build        # Production build → dist/
```

---

## Building the Android App Bundle (AAB)

### 1. Prerequisites
- Node 18+
- Android Studio (latest stable) with SDK Platform 36 installed
- Java 17+

### 2. Web build
```bash
npm run build
```

### 3. Sync to Android
```bash
npx cap sync android
```
This copies `dist/` into the Android project and updates native plugins.

### 4. Open in Android Studio
```bash
npx cap open android
```

### 5. Generate a signing keystore (one-time)
```bash
keytool -genkey -v \
  -keystore ten-mice-release.jks \
  -alias ten-mice \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```
Store the `.jks` file securely — **never commit it to version control**.

### 6. Configure signing in Android Studio
In `android/app/build.gradle`, add a `signingConfigs` block:
```groovy
signingConfigs {
    release {
        storeFile file("/path/to/ten-mice-release.jks")
        storePassword "YOUR_STORE_PASSWORD"
        keyAlias "ten-mice"
        keyPassword "YOUR_KEY_PASSWORD"
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```
Or use **Build → Generate Signed Bundle / APK → Android App Bundle** in Android Studio UI and fill in the keystore details there.

### 7. Build the AAB
**Option A — Android Studio UI:**
`Build → Generate Signed Bundle / APK → Android App Bundle → release`

**Option B — command line:**
```bash
cd android
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

### 8. Play App Signing
In Play Console, enroll in Play App Signing when uploading your first AAB. Google re-signs the final APKs; your upload key is the `.jks` above.

---

## Play Store checklist

| Item | Value |
|------|-------|
| App ID | `com.starlabs.tenmice` |
| Target SDK | API 36 (Android 14) |
| Content rating | IARC — Everyone (no violence, no gore, cartoon only) |
| Data Safety | No data collected, no data shared |
| Health declaration | No health features |
| 12-tester requirement | New personal accounts must have ≥12 testers in a closed track for 14 days before open/production review |

---

## Store asset sizes

| Asset | Size | Notes |
|-------|------|-------|
| App icon | 512×512 PNG | Adaptive: foreground layer + `#30160a` background |
| Feature graphic | 1024×500 PNG/JPG | Shown at top of store listing |
| Phone screenshots | 1080×1920 PNG | Min 2, max 8; portrait |
| Tablet screenshots | 1200×1920 | Optional but recommended |

### Generating placeholder assets
The SVG placeholders are in `assets/store/`. To convert to PNG (requires Inkscape or `rsvg-convert`):
```bash
rsvg-convert -w 512 -h 512 assets/store/icon.svg -o assets/store/icon-512.png
rsvg-convert -w 1024 -h 500 assets/store/feature.svg -o assets/store/feature.png
```

### Capturing screenshots
1. Run `npx cap open android` and launch the app on an emulator set to Pixel 6 (1080×2400 → crop to 1080×1920)
2. Play through each chapter to reach the desired screen
3. Use Android Studio's **Logcat → screenshot** button or `adb exec-out screencap -p > screen.png`

---

## Privacy

`public/privacy.html` is the full privacy policy. Host it on GitHub Pages (or any static host) and paste the live URL in Play Console → Store settings → Privacy policy URL.

No data is collected. The Data Safety section answer is truthfully: **no data collected, no data shared**.

---

## Architecture notes

```
src/engine/codec.ts   — pure TS math, no React deps, fully unit-tested
src/store/gameStore.ts — Zustand store; persisted slice → localStorage
src/screens/          — one file per screen
src/components/       — shared UI components
src/constants.ts      — APP_NAME + chapter definitions
```

The engine uses base-(rounds+1) encoding:
- 1 round → base-2 (binary), 2^N bottles
- 2 rounds → base-3, 3^N bottles
- Adding more rounds requires zero engine changes
