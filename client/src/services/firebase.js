// client/src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBenDPWUiEo2-qD5n7Yp4hKDQztXxLMAoc",
  authDomain: "matchday-df7c4.firebaseapp.com",
  projectId: "matchday-df7c4",
  storageBucket: "matchday-df7c4.firebasestorage.app",
  messagingSenderId: "75398284848",
  appId: "1:75398284848:web:9f7a3574ad23eaa7cccff5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;