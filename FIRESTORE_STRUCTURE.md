# 🔥 Firestore Database Structure

## Collections & Documents

### 👤 users
```javascript
users/{userId}
{
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  address: "123 Main St, Mumbai",
  createdAt: timestamp,
  profileImage: "url" // optional
}
```

### 🍕 foodItems
```javascript
foodItems/{itemId}
{
  name: "Margherita Pizza",
  description: "Classic cheese pizza",
  price: 299,
  category: "Pizza",
  image: "url",
  rating: 4.5,
  available: true,
  preparationTime: 20, // minutes
  tags: ["vegetarian", "popular"]
}
```

### 📦 orders
```javascript
orders/{orderId}
{
  userId: "user123",
  items: [
    {
      itemId: "item123",
      name: "Margherita Pizza",
      quantity: 2,
      price: 299
    }
  ],
  subtotal: 598,
  deliveryFee: 40,
  total: 638,
  status: "pending", // pending, preparing, on_the_way, delivered
  deliveryAddress: "123 Main St",
  createdAt: timestamp,
  deliveredAt: timestamp, // optional
  driverInfo: {
    name: "Rahul Kumar",
    phone: "+91 9876543210",
    location: {
      latitude: 28.6139,
      longitude: 77.2090
    }
  }
}
```

### 🏷️ categories
```javascript
categories/{categoryId}
{
  name: "Pizza",
  icon: "🍕",
  order: 1,
  active: true
}
```

### 🎁 offers
```javascript
offers/{offerId}
{
  title: "50% OFF",
  description: "On orders above ₹500",
  code: "FIRST50",
  discount: 50, // percentage
  minOrder: 500,
  validUntil: timestamp,
  active: true
}
```

## 🔐 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Anyone can read food items
    match /foodItems/{itemId} {
      allow read: if true;
      allow write: if false; // Only admin can write
    }
    
    // Users can read their own orders
    match /orders/{orderId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
      allow update: if false; // Only admin/driver can update
    }
    
    // Anyone can read categories and offers
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /offers/{offerId} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

## 📝 Sample Data to Add

### Add Categories
```javascript
// In Firebase Console → Firestore → Add Collection "categories"
[
  { name: "Pizza", icon: "🍕", order: 1, active: true },
  { name: "Burger", icon: "🍔", order: 2, active: true },
  { name: "Sushi", icon: "🍣", order: 3, active: true },
  { name: "Dessert", icon: "🍰", order: 4, active: true }
]
```

### Add Food Items
```javascript
// In Firebase Console → Firestore → Add Collection "foodItems"
[
  {
    name: "Margherita Pizza",
    description: "Classic cheese pizza with tomato sauce",
    price: 299,
    category: "Pizza",
    rating: 4.5,
    available: true,
    preparationTime: 20,
    tags: ["vegetarian", "popular"]
  },
  {
    name: "Cheese Burger",
    description: "Juicy beef patty with cheese",
    price: 199,
    category: "Burger",
    rating: 4.8,
    available: true,
    preparationTime: 15,
    tags: ["popular"]
  }
]
```

## 🚀 Quick Setup Script

You can create a Cloud Function to populate initial data:

```javascript
// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.initializeData = functions.https.onRequest(async (req, res) => {
  const db = admin.firestore();
  
  // Add categories
  const categories = [
    { name: "Pizza", icon: "🍕", order: 1, active: true },
    { name: "Burger", icon: "🍔", order: 2, active: true },
  ];
  
  for (const cat of categories) {
    await db.collection('categories').add(cat);
  }
  
  res.send('Data initialized!');
});
```

---

Use this structure to set up your Firestore database! 🔥
