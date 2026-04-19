# 30-Day Reset

A local habit tracker for a 30-day physical health and discipline journey.

## What it tracks

- Daily gym completion
- No masturbation
- No porn
- 3 meals completed
- Meals prepared by you
- Optional support habits like sleep, water, walking, stretching, meditation, reading, and avoiding junk food

## How to run in VS Code

This project has no build step and no npm dependencies.

1. Open the folder `C:\Users\AmanSharma\Downloads\DailyTracker` in VS Code.
2. Install the `Live Server` extension if you want a one-click local server.
3. Open `index.html`.
4. Either:
   - right-click and choose `Open with Live Server`, or
   - open `index.html` directly in your browser.

## Data storage

Your entries are saved in browser `localStorage` on your machine.

## Android app

An Android wrapper project is included in:

- `C:\Users\AmanSharma\Downloads\DailyTracker\android`

This Android app uses a native `WebView` to load the local tracker files from:

- `android/app/src/main/assets/www`

### What you need to build the APK locally

- Android Studio
- Android SDK for API 34
- Java 17

### Important note about your current system

The machine currently has Java 8 installed, which is too old for the Android Gradle setup in this project. To build the APK, install Android Studio and use its bundled JDK 17, or install Java 17 separately.

### How to test on your system

1. Open the `android` folder in Android Studio.
2. Let Android Studio install any missing SDK and Gradle components.
3. Wait for the Gradle sync to finish.
4. Run the app on:
   - an Android emulator, or
   - your Android phone with USB debugging enabled

### How to build the APK

Inside Android Studio:

1. Open the `android` project.
2. Choose `Build > Build APK(s)`.
3. After the build finishes, Android Studio will give you the APK location.

Typical output path:

- `android/app/build/outputs/apk/debug/app-debug.apk`

### How to install on your phone

1. Copy the generated `.apk` file to your Android phone.
2. Open it on the phone.
3. Allow installation from unknown sources if Android asks.
4. Install the app.

## Files

- `index.html` contains the app structure
- `styles.css` contains the styling
- `app.js` contains the tracker logic and local persistence
- `android/` contains the Android Studio project
