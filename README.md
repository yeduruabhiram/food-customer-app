# 🍜 Mentneo - Smart Food Delivery App

A modern food delivery app built with React Native, Expo, and Firebase.

## 🎨 Design Features

- **Orange Primary Theme** (#F7931A)
- Clean, minimal UI with rounded corners
- Soft shadows and premium feel
- iOS-friendly design
- Complete user flow from splash to order tracking

## 🚀 Tech Stack

### Frontend
- React Native + Expo
- React Navigation (Stack & Bottom Tabs)
- Zustand (State Management)
- React Native Maps (Live Tracking)
- Lottie (Animations)

### Backend
- Firebase Authentication
- Firebase Firestore (Database)
- Firebase Storage (Images)
- Firebase Cloud Functions (Optional)

## 📱 Screens Included

1. ✅ Splash Screen
2. ✅ Login Screen
3. ✅ Signup Screen
4. ✅ Home Screen (Categories, Popular Items, Offers)
5. ✅ Cart Screen
6. ✅ Order Tracking Screen (Live Map)
7. ✅ Order Success Screen
8. ✅ Profile Screen

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16+)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (or Expo Go app)

### Installation

1. Navigate to project directory:
```bash
cd mentneo-app
```

2. Install dependencies (already done):
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your device:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your phone

## 🔥 Firebase Configuration

The app is already configured with your Firebase project:
- Project ID: `food-app-756d7`
- All Firebase services are set up in `src/config/firebase.js`

### Enable Firebase Services:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `food-app-756d7`
3. Enable:
   - Authentication (Email/Password)
   - Firestore Database
   - Storage

## 📂 Project Structure

```
mentneo-app/
├── src/
│   ├── components/       # Reusable components
│   │   ├── CustomButton.js
│   │   └── CustomInput.js
│   ├── config/          # Firebase config
│   │   └── firebase.js
│   ├── constants/       # Theme & styles
│   │   └── theme.js
│   ├── navigation/      # Navigation setup
│   │   └── AppNavigator.js
│   ├── screens/         # All app screens
│   │   ├── SplashScreen.js
│   │   ├── LoginScreen.js
│   │   ├── SignupScreen.js
│   │   ├── HomeScreen.js
│   │   ├── CartScreen.js
│   │   ├── OrderTrackingScreen.js
│   │   ├── OrderSuccessScreen.js
│   │   └── ProfileScreen.js
│   └── store/           # State management
│       └── useStore.js
├── App.js               # Entry point
└── package.json
```

## 🎯 Key Features

- **Authentication**: Email/password login & signup
- **State Management**: Zustand for cart & user state
- **Navigation**: Stack + Bottom Tab navigation
- **Live Tracking**: Google Maps integration
- **Cart System**: Add, remove, update quantities
- **Order Flow**: Complete checkout to delivery tracking

## 🎨 Design Specs

### Colors
- Primary: `#F7931A` (Orange)
- White: `#FFFFFF`
- Black: `#2D2D2D`
- Grey: `#888888`
- Light Orange: `#F9A64A`

### Sizes
- Input Height: 120px
- Button Height: 120px
- Card Radius: 28px
- Nav Bar Height: 160px

## 🚀 Next Steps

1. **Add Real Data**: Connect to Firestore for food items
2. **Payment Integration**: Add Razorpay/Stripe
3. **Push Notifications**: Firebase Cloud Messaging
4. **Admin Panel**: Build with React.js
5. **AI Features**: Order suggestions, chatbot

## 📱 Build for Production

```bash
# Build for Android
npx expo build:android

# Build for iOS
npx expo build:ios

# Or use EAS Build
eas build --platform android
eas build --platform ios
```

## 🤝 Support

For issues or questions, check the Firebase console and Expo documentation.

---

Built with ❤️ using React Native + Expo + Firebase
