// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDbNCJxi5ejgZhkd_cJxoHm0eO9PDf2l2E",
    authDomain: "florasye-2e994.firebaseapp.com",
    projectId: "florasye-2e994",
    storageBucket: "florasye-2e994.firebasestorage.app",
    messagingSenderId: "613319130055",
    appId: "1:613319130055:web:b5f65dd96a79190cb577e2",
    measurementId: "G-GEJVL4JNYB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);