import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyAjMMCQz4JH4cpIaBVzslerggFlAmTCPLM",
  authDomain: "servieatdoor.firebaseapp.com",
  projectId: "servieatdoor",
  storageBucket: "servieatdoor.firebasestorage.app",
  messagingSenderId: "209240999232",
  appId: "1:209240999232:web:185f434a72ddac542b66a5",
  measurementId: "G-42HDW7CWQ7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Connect to emulators in development
if (window.location.hostname === 'localhost') {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectFunctionsEmulator(functions, 'localhost', 5001);
}

export { auth, db, functions };
export default app;