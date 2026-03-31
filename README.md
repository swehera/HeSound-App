# 🎵 HeSound — Audio Sharing App

A full-featured React Native audio content sharing platform. Users can discover and stream audio, follow creators, and get personalized feeds. Creators can upload tracks, manage their library, and see play analytics.

---

## 📁 Project Structure

```
HeSound/
├── src/
│   ├── assets/              → fonts, icons, images
│   ├── components/
│   │   ├── common/          → Button, Input, Loader, Header
│   │   └── audio/           → AudioCard, AudioPlayer, ProgressBar
│   ├── screens/
│   │   ├── auth/            → LoginScreen, RegisterScreen
│   │   ├── home/            → HomeScreen, FeedScreen
│   │   ├── audio/           → AudioDetailsScreen, UploadAudioScreen
│   │   ├── profile/         → ProfileScreen, CreatorProfileScreen
│   │   ├── search/          → SearchScreen
│   │   └── admin/           → DashboardScreen
│   ├── navigation/          → AppNavigator, AuthNavigator, TabNavigator
│   ├── redux/               → store.js + authSlice, audioSlice, userSlice
│   ├── services/            → api.js, authService, audioService, userService
│   ├── hooks/               → useAuth, useAudioPlayer, useFetch
│   ├── utils/               → constants, helpers, storage
│   ├── config/              → index.js (API base URL)
│   ├── styles/              → theme.js, globalStyles.js
│   └── App.jsx
├── android/
├── .env
├── package.json
└── README.md
```

---

## ✅ Prerequisites

Install these before starting:

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 18 | https://nodejs.org |
| JDK | 17 (Temurin recommended) | https://adoptium.net |
| Android Studio | Latest | https://developer.android.com/studio |
| React Native CLI | Latest | `npm install -g react-native-cli` |

Also ensure:
- **Android SDK** is installed via Android Studio → SDK Manager
- **ANDROID_HOME** environment variable is set
- **USB Debugging** is enabled on your physical Android device

---

## ⚙️ Environment Setup

### 1. Set ANDROID_HOME (Windows)

```
System Properties → Environment Variables → New:
  Variable: ANDROID_HOME
  Value:    C:\Users\YourName\AppData\Local\Android\Sdk

Add to PATH:
  %ANDROID_HOME%\platform-tools
  %ANDROID_HOME%\tools
```

### 1. Set ANDROID_HOME (Mac/Linux)

Add to `~/.bashrc` or `~/.zshrc`:

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk      # Mac
export ANDROID_HOME=$HOME/Android/Sdk              # Linux
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
source ~/.zshrc   # or ~/.bashrc
```

---

## 📡 Connect to Your Backend

### Find your computer's local IP

```bash
# Windows
ipconfig
# Look for "IPv4 Address" under your active WiFi adapter e.g. 192.168.1.100

# Mac / Linux
ifconfig | grep inet
# Look for something like 192.168.1.100
```

### Update .env

Open `HeSound/.env` and set:

```env
API_BASE_URL=http://192.168.1.100:5000
```

Replace `192.168.1.100` with your actual local IP.

> ⚠️ **Both your phone and computer must be on the same WiFi network.**

---

## 🚀 Installation & Run Steps

### Step 1 — Install dependencies

```bash
cd HeSound
npm install
```

### Step 2 — Initialize React Native project structure

Since this is source code only (no `node_modules`), you need to init the RN CLI project first:

```bash
# Option A: Init fresh then copy src (recommended)
npx @react-native-community/cli@latest init HeSound --version 0.73.6
# Then replace the generated src/ and config files with this project's files

# Option B: If you already have the full project folder
cd HeSound && npm install
```

### Step 3 — Connect your Android device

1. Enable **Developer Options** on your phone:
   - Go to **Settings → About Phone**
   - Tap **Build Number** 7 times
2. Enable **USB Debugging**:
   - **Settings → Developer Options → USB Debugging → ON**
3. Connect phone to computer via USB
4. Accept the "Allow USB Debugging" prompt on your phone
5. Verify device is detected:

```bash
adb devices
# Should show: List of devices attached
#              ABC123XYZ    device
```

### Step 4 — Start Metro bundler

```bash
npm start
# or
npm run start:reset   # clears cache
```

Keep this terminal open.

### Step 5 — Build & run on device

Open a **new terminal** in the HeSound folder:

```bash
npm run android
```

This will:
1. Build the Android APK
2. Install it on your connected phone
3. Launch the app automatically

> First build takes 3-5 minutes. Subsequent builds are much faster.

---

## 🔧 Troubleshooting

### "No devices/emulators found"

```bash
adb kill-server
adb start-server
adb devices
```

### Metro bundler error / cache issue

```bash
npm run start:reset
# In a new terminal:
npm run android
```

### Build failed: SDK not found

Make sure `ANDROID_HOME` is set correctly:

```bash
echo $ANDROID_HOME   # Should print the SDK path
```

### Network error / can't reach API

- Confirm both phone and PC are on **same WiFi**
- Check IP in `.env` is correct: `API_BASE_URL=http://YOUR_IP:5000`
- Make sure backend server is running: `npm run dev` inside `audio-platform-backend/`
- Try pinging from phone: open browser on phone → `http://YOUR_IP:5000/health`

### "Unable to load script" on phone

```bash
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5000 tcp:5000
```

This tunnels the Metro port and backend port through USB.

### Gradle build error (Java version)

Ensure you have **JDK 17**:

```bash
java -version
# Should print: openjdk version "17.x.x"
```

Set `JAVA_HOME` if needed:

```bash
export JAVA_HOME=/path/to/jdk17
```

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `react-navigation` | Screen navigation |
| `@reduxjs/toolkit` + `redux-persist` | State management & persistence |
| `react-native-track-player` | Background audio playback |
| `react-native-document-picker` | Pick audio files |
| `react-native-image-picker` | Pick poster/avatar images |
| `react-native-linear-gradient` | UI gradients |
| `react-native-vector-icons` | Icons |
| `react-native-toast-message` | Toast notifications |
| `axios` | HTTP client |
| `@react-native-async-storage/async-storage` | Local token storage |

---

## 📱 App Features by Role

### 🎧 Listener (User)
- Browse trending audio on home screen
- Personalized feed from followed creators
- Search audio & creators
- Follow / unfollow creators
- Stream audio with background playback & seek
- View creator profiles

### 🎙️ Creator
- Upload audio (MP3/WAV/OGG/FLAC/AAC) with cover art
- Manage tracks (publish/unpublish, delete)
- View play statistics (total, today, this week)
- See follower count and list
- Edit profile with avatar

### 🛡️ Admin
- Dashboard with platform stats
- Top 100 most played audio
- Manage all users and creators
- Activate / deactivate accounts

---

## 🎨 Design System

The app uses a **dark purple theme**:

| Token | Value |
|-------|-------|
| Background | `#0F0F1A` |
| Primary | `#6C63FF` |
| Secondary | `#FF6584` |
| Accent | `#43E97B` |
| Card | `#16213E` |
| Text | `#FFFFFF` |

---

## 🔑 Demo Accounts (after running backend seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@audioplatform.com | Admin@123456 |
| Creator | demo_creator@audioplatform.com | Creator@123456 |
| User | demo_user@audioplatform.com | User@123456 |

---

## 📋 Quick Checklist

Before running the app, confirm:

- [ ] Backend is running on your PC: `npm run dev` in `audio-platform-backend/`
- [ ] Database migrations ran: `npm run migrate`
- [ ] `.env` has correct `API_BASE_URL` with your local IP
- [ ] Phone connected via USB with USB Debugging ON
- [ ] `adb devices` shows your device
- [ ] Metro bundler is running: `npm start`
- [ ] Same WiFi network for phone and PC
