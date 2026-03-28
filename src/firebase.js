import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Aici sunt cheile tale secrete:
const firebaseConfig = {
  apiKey: "AIzaSyDbtpXx9NAUajCffD1FQFFHdUo0gDqMZ-Q",
  authDomain: "banca-de-timp-23ad7.firebaseapp.com",
  projectId: "banca-de-timp-23ad7",
  storageBucket: "banca-de-timp-23ad7.firebasestorage.app",
  messagingSenderId: "883131810638",
  appId: "1:883131810638:web:320d7603e0b9b89ec9941f",
  measurementId: "G-NHHMW7Z0Q1"
};

// Inițializăm Firebase
const app = initializeApp(firebaseConfig);

// Pregătim funcțiile de Logare și Baza de date ca să le folosim în aplicație
export const auth = getAuth(app);
export const db = getFirestore(app);