import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// This config is public by design — Firestore security rules (see firestore.rules)
// are what protect the data, not these keys.
const firebaseConfig = {
  apiKey: 'AIzaSyCY9YEez4FBOkG9rvoPiTTxGhpRL_NIy6A',
  authDomain: 'shared-haven.firebaseapp.com',
  projectId: 'shared-haven',
  storageBucket: 'shared-haven.firebasestorage.app',
  messagingSenderId: '375411168284',
  appId: '1:375411168284:web:61a33e81fa5b8effccfbd9',
  measurementId: 'G-R5K3JJN1P7',
}

export const isConfigured = !Object.values(firebaseConfig).some((v) => v.startsWith('YOUR_'))

export const app = isConfigured ? initializeApp(firebaseConfig) : null
export const db = isConfigured ? getFirestore(app) : null
