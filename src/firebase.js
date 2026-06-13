import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD65iLPdDUjtHbNbvHbWZcHq0W19CDTO_s",
  authDomain: "tradewithkrishna-3f5a2.firebaseapp.com",
  projectId: "tradewithkrishna-3f5a2",
  storageBucket: "tradewithkrishna-3f5a2.firebasestorage.app",
  messagingSenderId: "835342503906",
  appId: "1:835342503906:web:1c29e4807c2d06c12273bb",
  measurementId: "G-CXPWXQFS5E"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
