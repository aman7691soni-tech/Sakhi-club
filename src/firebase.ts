import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyBtSYJNE9GSNYNO7UTq9o5LwPPSETwqcdA",
  authDomain: "second-lyceum-qtpfc.firebaseapp.com",
  projectId: "second-lyceum-qtpfc",
  storageBucket: "second-lyceum-qtpfc.firebasestorage.app",
  messagingSenderId: "428218805848",
  appId: "1:428218805848:web:0a9048be2c6fe48126642d",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID specified in the configuration
export const db = getFirestore(app, "ai-studio-ee4b7add-16b0-46d9-9962-adfeb7ce3f80");
export default app;
