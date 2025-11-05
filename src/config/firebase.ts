import { initializeApp } from 'firebase/app';
import { initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDTNVuAiQF-zuAvGkQliRUWIiRyGkdhAIU",
  authDomain: "astronatalchart-5a92b.firebaseapp.com",
  projectId: "astronatalchart-5a92b",
  storageBucket: "astronatalchart-5a92b.firebasestorage.app",
  messagingSenderId: "321585978968",
  appId: "1:321585978968:web:6d9253db7a8558610b742d",
  measurementId: "G-7HKJ2D32BB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth для Expo
const auth = initializeAuth(app);

// Initialize Firestore
const firestore = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { auth, firestore, storage };
export default app;