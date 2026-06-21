import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, collection, getDocs, query, limit } from 'firebase/firestore'
const firebaseConfig = {
  apiKey: 'AIzaSyCY9YEez4FBOkG9rvoPiTTxGhpRL_NIy6A',
  authDomain: 'shared-haven.firebaseapp.com',
  projectId: 'shared-haven',
  storageBucket: 'shared-haven.firebasestorage.app',
  messagingSenderId: '375411168284',
  appId: '1:375411168284:web:61a33e81fa5b8effccfbd9',
}
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)
const pw = process.argv[2]
try {
  const cred = await signInWithEmailAndPassword(auth, 'brightmorkli37@gmail.com', pw)
  console.log('AUTH OK — uid', cred.user.uid)
  const snap = await getDocs(query(collection(db, 'applications'), limit(5)))
  console.log('FIRESTORE OK — staff list allowed. docs:', snap.size)
  console.log('ALL GOOD')
} catch (e) {
  console.error('FAILED:', e.code || e.name)
}
