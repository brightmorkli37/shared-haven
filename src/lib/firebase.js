import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// This config is public by design — Firestore security rules (see firestore.rules)
// are what protect the data, not these keys.
//
// TODO: create the "shared-haven" project in the Firebase Console, enable
// Firestore + Email/Password Authentication, then paste the web app config here.
// Until then the site runs in demo mode: the chatbot answers application lookups
// from a small built-in sample, and /admin shows setup instructions.
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT',
  storageBucket: 'YOUR_PROJECT.firebasestorage.app',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
}

export const isConfigured = !Object.values(firebaseConfig).some((v) => v.startsWith('YOUR_'))

export const app = isConfigured ? initializeApp(firebaseConfig) : null
export const db = isConfigured ? getFirestore(app) : null
