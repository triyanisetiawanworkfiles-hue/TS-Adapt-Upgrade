# Stretch & Mobility in TS

The Mobility tab is part of the existing hub. The 36 records are bundled locally in www/apps/mobility/data.js; search, category filters, exercise details, side and set progression, repetition tracking, and the persistent countdown timer work offline.

## Build an APK

The source archive does not contain a generated Android platform. The repository workflow creates it with Capacitor. With Node.js, npm, Java 17, and the Android SDK installed, run:

    npm ci
    npx cap add android
    npx cap sync android
    cd android
    .\gradlew.bat assembleDebug

The debug APK is written to android/app/build/outputs/apk/debug/app-debug.apk.
