# 🚀 Quick Start Guide - Mentneo

## Run the App (3 Steps)

### 1. Start Development Server
```bash
cd mentneo-app
npm start
```

### 2. Open on Device
- **iOS**: Press `i` (requires Mac + Xcode)
- **Android**: Press `a` (requires Android Studio)
- **Phone**: Scan QR code with Expo Go app

### 3. Test the App
- Wait for splash screen (2.5 seconds)
- Create account on signup screen
- Browse food items on home
- Add items to cart
- Checkout and track order

## 🔥 Firebase Setup (Required for Auth)

1. Go to: https://console.firebase.google.com/
2. Open project: `food-app-756d7`
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** → Start in test mode
5. Enable **Storage** → Start in test mode

## 🎯 Demo Flow

```
Splash (auto) → Login → Signup → Home → Cart → Tracking → Success
```

## 📱 Test Credentials

Create your own account or use:
- Email: `test@mentneo.com`
- Password: `test123`

(You need to create this in Firebase first)

## 🐛 Common Issues

**Metro bundler error?**
```bash
npm start -- --clear
```

**Firebase error?**
- Check internet connection
- Verify Firebase services are enabled

**Map not showing?**
- Maps work better on real devices
- Emulator may need Google Play Services

## 🎨 Customization

Edit these files:
- **Colors**: `src/constants/theme.js`
- **Firebase**: `src/config/firebase.js`
- **Food Items**: `src/screens/HomeScreen.js`

---

That's it! You're ready to go 🔥
