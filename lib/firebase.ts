import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signInAnonymously } from "firebase/auth";
import { getFirestore, initializeFirestore, doc, setDoc, getDoc, deleteDoc, collection, query, where, onSnapshot, updateDoc, addDoc, serverTimestamp, orderBy } from "firebase/firestore";
import appletConfig from "../firebase-applet-config.json";

const config = {
  ...appletConfig,
  firestoreDatabaseId: "ai-studio-60f2ea55-2001-4229-85c5-a48de14e824e"
};

const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
  measurementId: config.measurementId,
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = initializeFirestore(app, { experimentalForceLongPolling: true });

if (config.firestoreDatabaseId) {
    (db as any)._databaseId = {
      projectId: config.projectId,
      database: config.firestoreDatabaseId
    };
}

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/calendar');
googleProvider.addScope('https://www.googleapis.com/auth/gmail.send');
googleProvider.addScope('https://www.googleapis.com/auth/tasks');
googleProvider.addScope('https://www.googleapis.com/auth/chat.spaces');
googleProvider.addScope('https://www.googleapis.com/auth/chat.messages');
googleProvider.addScope('https://www.googleapis.com/auth/contacts');

export { sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signInAnonymously, app, auth, db, googleProvider, signInWithPopup, firebaseSignOut, onAuthStateChanged, doc, setDoc, getDoc, deleteDoc, collection, query, where, onSnapshot, updateDoc, addDoc, serverTimestamp, orderBy };
