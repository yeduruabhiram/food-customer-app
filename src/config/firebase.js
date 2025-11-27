import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAfAzhLb8JMm1aCF3_s960h5sggovnzrPc",
  authDomain: "food-app-756d7.firebaseapp.com",
  projectId: "food-app-756d7",
  storageBucket: "food-app-756d7.firebasestorage.app",
  messagingSenderId: "616174465904",
  appId: "1:616174465904:web:e43947fd071a00ec2ad5b5",
  measurementId: "G-MSH14QS316"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
