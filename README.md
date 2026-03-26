# 🛡️ SentinelEdge — Expo App

## Run on your PHONE in 3 steps (no Android Studio needed!) 

### Step 1 — Install Expo Go on your phone
- Android: https://play.google.com/store/apps/details?id=host.exp.exponent
- iPhone: https://apps.apple.com/app/expo-go/id982107779

### Step 2 — Set up the project on your laptop
Open PowerShell / Terminal in the SentinelEdgeExpo folder and run:

```bash
npm install
npx expo start
```

### Step 3 — Scan the QR code
- A QR code will appear in your terminal
- Open **Expo Go** on your phone
- Tap **"Scan QR Code"** and scan it
- ✅ The app opens live on your phone!

---

## 📂 Project Structure

```
SentinelEdgeExpo/
├── App.tsx                        ← Entry point + navigation
├── app.json                       ← Expo config
├── src/
│   ├── theme.ts                   ← Colors & spacing
│   ├── context/AppContext.tsx     ← Global state + mock data
│   └── screens/
│       ├── HomeScreen.tsx         ← Dashboard
│       ├── CallLogsScreen.tsx     ← Call history with search
│       ├── AlertScreen.tsx        ← Risk detail modal
│       ├── ProfileScreen.tsx      ← Behavior analytics
│       └── SettingsScreen.tsx     ← App settings
```

---

## 🚨 Troubleshooting

**"Command not found: expo"**
```bash
npm install -g expo-cli
```

**Phone and laptop must be on the same Wi-Fi network** for Expo Go to connect.

**If QR code scan fails**, press `tunnel` in the Expo terminal menu.

---

## 🏆 Demo Features for Judges
- Tap the 🛡️ shield to toggle protection on/off
- Go to **Calls** tab → tap any red/flagged call to see the risk analysis
- The **Profile** tab shows the hourly activity chart and trusted contacts
- All analysis is shown as on-device only — no servers involved
