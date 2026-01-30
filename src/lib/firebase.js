import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyC663rF7hHsVN7opNnRa4AqIKA2cfJkA0c",
    authDomain: "money-e3a51.firebaseapp.com",
    projectId: "money-e3a51",
    storageBucket: "money-e3a51.firebasestorage.app",
    messagingSenderId: "332329666444",
    appId: "1:332329666444:web:06bdf49039bd2a013338a9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
