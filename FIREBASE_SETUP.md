# 🔥 Firebase Setup Guide for Mentneo

## Step 1: Access Firebase Console

1. Go to: https://console.firebase.google.com/
2. Sign in with your Google account
3. Select your project: **food-app-756d7**

---

## Step 2: Enable Authentication

1. In the left sidebar, click **Authentication**
2. Click **Get Started** (if not already enabled)
3. Go to **Sign-in method** tab
4. Click on **Email/Password**
5. Toggle **Enable** to ON
6. Click **Save**

✅ Now users can sign up and log in with email/password

---

## Step 3: Create Firestore Database

1. In the left sidebar, click **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select a location (choose closest to your users, e.g., `asia-south1` for India)
5. Click **Enable**

### Set Up Firestore Rules

1. Go to **Firestore Database** → **Rules** tab
2. Replace the existing rules with the content from `firestore.rules` file:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    match /users/{userId} {
      allow read: if isOwner(userId);
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isOwner(userId);
      allow delete: if isOwner(userId);
    }
    
    match /foodItems/{itemId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /offers/{offerId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /orders/{orderId} {
      allow read: if isAuthenticated() && 
                     (resource.data.userId == request.auth.uid);
      allow create: if isAuthenticated() && 
                       request.resource.data.userId == request.auth.uid;
      allow update: if false;
      allow delete: if false;
    }
    
    match /carts/{userId} {
      allow read, write: if isOwner(userId);
    }
    
    match /reviews/{reviewId} {
      allow read: if true;
      allow create: if isAuthenticated();
      allow update, delete: if isAuthenticated() && 
                               resource.data.userId == request.auth.uid;
    }
  }
}
```

3. Click **Publish**

✅ Firestore is now ready with proper security rules

---

## Step 4: Enable Storage

1. In the left sidebar, click **Storage**
2. Click **Get Started**
3. Choose **Start in test mode**
4. Click **Next**
5. Select same location as Firestore
6. Click **Done**

### Set Up Storage Rules

1. Go to **Storage** → **Rules** tab
2. Replace with content from `storage.rules` file:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isValidSize() {
      return request.resource.size < 5 * 1024 * 1024;
    }
    
    function isImage() {
      return request.resource.contentType.matches('image/.*');
    }
    
    match /users/{userId}/profile/{imageId} {
      allow read: if true;
      allow write: if isAuthenticated() && 
                      request.auth.uid == userId && 
                      isImage() && 
                      isValidSize();
    }
    
    match /foodItems/{imageId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /categories/{imageId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /offers/{imageId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /orders/{orderId}/{imageId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
  }
}
```

3. Click **Publish**

✅ Storage is now ready for images

---

## Step 5: Add Sample Data to Firestore

### Add Categories

1. Go to **Firestore Database** → **Data** tab
2. Click **Start collection**
3. Collection ID: `categories`
4. Click **Next**
5. Add documents:

**Document 1:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Pizza`
  - `icon` (string): `🍕`
  - `order` (number): `1`
  - `active` (boolean): `true`

**Document 2:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Burger`
  - `icon` (string): `🍔`
  - `order` (number): `2`
  - `active` (boolean): `true`

**Document 3:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Sushi`
  - `icon` (string): `🍣`
  - `order` (number): `3`
  - `active` (boolean): `true`

**Document 4:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Dessert`
  - `icon` (string): `🍰`
  - `order` (number): `4`
  - `active` (boolean): `true`

### Add Food Items

1. Click **Start collection**
2. Collection ID: `foodItems`
3. Add documents:

**Document 1:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Margherita Pizza`
  - `description` (string): `Classic cheese pizza with tomato sauce`
  - `price` (number): `299`
  - `category` (string): `Pizza`
  - `rating` (number): `4.5`
  - `available` (boolean): `true`
  - `preparationTime` (number): `20`
  - `tags` (array): `["vegetarian", "popular"]`

**Document 2:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Cheese Burger`
  - `description` (string): `Juicy beef patty with cheese`
  - `price` (number): `199`
  - `category` (string): `Burger`
  - `rating` (number): `4.8`
  - `available` (boolean): `true`
  - `preparationTime` (number): `15`
  - `tags` (array): `["popular"]`

**Document 3:**
- Document ID: Auto-ID
- Fields:
  - `name` (string): `Salmon Sushi`
  - `description` (string): `Fresh salmon sushi rolls`
  - `price` (number): `499`
  - `category` (string): `Sushi`
  - `rating` (number): `4.7`
  - `available` (boolean): `true`
  - `preparationTime` (number): `25`
  - `tags` (array): `["popular", "healthy"]`

---

## Step 6: Test Your Setup

1. Open your app: http://localhost:8081
2. Click **Sign Up**
3. Create a new account
4. You should be able to:
   - ✅ Sign up successfully
   - ✅ See your user data in Firestore → users collection
   - ✅ Browse food items
   - ✅ Add items to cart
   - ✅ Place orders

---

## Quick Copy-Paste Rules

### Firestore Rules (Copy from `firestore.rules` file)
See the file in your project: `mentneo-app/firestore.rules`

### Storage Rules (Copy from `storage.rules` file)
See the file in your project: `mentneo-app/storage.rules`

---

## Troubleshooting

### "Permission Denied" Error
- Make sure you published the Firestore rules
- Check that Authentication is enabled
- Verify user is logged in

### "Firebase not initialized" Error
- Check `src/config/firebase.js` has correct credentials
- Restart the development server

### Can't Create Account
- Enable Email/Password authentication
- Check browser console for specific errors

---

## Security Notes

⚠️ **Current Setup is for DEVELOPMENT**

For production:
1. Change Firestore rules from test mode to production rules
2. Add admin role checks for write operations
3. Enable App Check for additional security
4. Set up proper indexes for queries
5. Enable Firebase Analytics

---

## Next Steps

1. ✅ Enable all Firebase services
2. ✅ Add sample data
3. ✅ Test authentication
4. 🔄 Connect app to real data (update HomeScreen to fetch from Firestore)
5. 🔄 Add payment integration
6. 🔄 Set up Cloud Functions for order processing

---

Your Firebase is now ready! 🔥
