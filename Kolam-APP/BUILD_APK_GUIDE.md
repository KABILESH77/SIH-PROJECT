# Building Kolamist APK Guide

## Prerequisites

You need **ONE** of these options to build the APK:

---

## Option 1: Android Studio (Recommended for first-time)

### Step 1: Install Android Studio
1. Download from: https://developer.android.com/studio
2. Install and open Android Studio
3. During setup, install Android SDK (API 33 or higher)

### Step 2: Build APK
```bash
# In the project folder, run:
npx cap open android
```

This opens the project in Android Studio. Then:
1. Wait for Gradle sync to complete
2. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Option 2: Command Line Build (If you have Android SDK)

### Step 1: Set up Android SDK
```powershell
# Set environment variables (replace path if different)
$env:ANDROID_HOME = "C:\Users\DELL\AppData\Local\Android\Sdk"
$env:ANDROID_SDK_ROOT = "C:\Users\DELL\AppData\Local\Android\Sdk"
```

### Step 2: Build Debug APK
```bash
cd android
./gradlew assembleDebug
```

APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

### Step 3: Build Release APK (signed)
```bash
cd android
./gradlew assembleRelease
```

---

## Option 3: Cloud Build (No local installation needed)

### Using GitHub Actions
1. Push the code to GitHub
2. Use the workflow file below to auto-build APK

### Using Expo EAS Build (Alternative)
Convert to Expo and use EAS Build service

---

## Quick Commands Reference

```bash
# Rebuild web app
npm run build

# Sync changes to Android
npx cap sync android

# Open in Android Studio
npx cap open android

# Build debug APK (requires Android SDK)
cd android && ./gradlew assembleDebug
```

---

## Troubleshooting

### "SDK location not found"
Create `android/local.properties` with:
```
sdk.dir=C:\\Users\\DELL\\AppData\\Local\\Android\\Sdk
```

### Camera not working
Ensure permissions are granted in app settings on device.

### App crashes on start
Check that the backend API URL is accessible from the device.

---

## APK Details
- **App Name:** Kolamist
- **Package ID:** com.kolamist.app
- **Min SDK:** 22 (Android 5.1)
- **Target SDK:** 34 (Android 14)
