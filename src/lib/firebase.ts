import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "visitlytics-dvx6d",
  appId: "1:305464659457:web:d6cbd6983426118d6bba00",
  storageBucket: "visitlytics-dvx6d.firebasestorage.app",
  apiKey: "AIzaSyAbjwAZ4KeFVeB0x4Q7mFP_PH-3KMi9I9k",
  authDomain: "visitlytics-dvx6d.firebaseapp.com",
  messagingSenderId: "305464659457"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
