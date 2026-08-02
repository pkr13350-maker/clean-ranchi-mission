// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDPzBwDPIFGvYtR1cHv9YeOt0IDjm5QtxU",
  authDomain: "cleanranchi-992c3.firebaseapp.com",
  projectId: "cleanranchi-992c3",
  storageBucket: "cleanranchi-992c3.firebasestorage.app",
  messagingSenderId: "227749221162",
  appId: "1:227749221162:web:d273121db9e09d41178453"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

export { db };