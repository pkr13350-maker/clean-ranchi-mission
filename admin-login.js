import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPzBwDPIFGvYtR1cHv9YeOt0IDjm5QtxU",
  authDomain: "cleanranchi-992c3.firebaseapp.com",
  projectId: "cleanranchi-992c3",
  storageBucket: "cleanranchi-992c3.firebasestorage.app",
  messagingSenderId: "227749221162",
  appId: "1:227749221162:web:d273121db9e09d41178453"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.getElementById("adminLogin").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("Login Successful");
    window.location.href = "admin.html";
  } catch (error) {
    alert(error.message);
  }
});