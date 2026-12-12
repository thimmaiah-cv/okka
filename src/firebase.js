import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCgSMvbzxvusydUzzzUlcLiEpr-UEHqd2k",
  authDomain: "okka-chettangada.firebaseapp.com",
  projectId: "okka-chettangada",
  storageBucket: "okka-chettangada.firebasestorage.app",
  messagingSenderId: "536175778435",
  appId: "1:536175778435:web:0d0cc0657dd6a726d099b6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;