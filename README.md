# Bhasha AI (ভাষা)

Voice, Camera ও Text translator. Glisse (Liquid Glass) + GSAP, Gemini API দিয়ে auto-detect translate.

## Web এ চালান
    npm install
    npm run build      # www/index.html তৈরি হবে
www/index.html Chrome এ খুলুন (mic/camera এর জন্য localhost বা https লাগে)।

## APK বানানোর ২টা উপায়
**১. GitHub দিয়ে (সবচেয়ে সহজ, কিছু install লাগে না)**
1. এই folder টা একটা নতুন GitHub repo তে upload করুন।
2. Repo এর Actions tab → "Build APK" চালান (push করলেই নিজে চলে)।
3. কাজ শেষ হলে (প্রায় ৫–৮ মিনিট) run এর নিচে Artifacts থেকে `bhasha-ai-apk` download করুন, ভেতরে app-debug.apk।
4. Phone এ APK install করুন (Unknown sources allow করতে হতে পারে)।

**২. নিজের PC তে**
    npm install
    npm run build
    npx cap add android
    # android/app/src/main/AndroidManifest.xml এ RECORD_AUDIO, CAMERA permission যোগ করুন
    npx cap sync android
    cd android && ./gradlew assembleDebug
APK: android/app/build/outputs/apk/debug/app-debug.apk (Android Studio + JDK 17 লাগবে)

## প্রথমবার
Settings এ গিয়ে Gemini API key দিন (aistudio.google.com এ free)। Key শুধু phone এ থাকে।
