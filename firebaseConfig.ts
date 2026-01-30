// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
apiKey: "AIzaSyDXoy2hEb_maSSdFZfzBsu-HxwMecf9vbw",
authDomain: "workflow-apk.firebaseapp.com",
projectId: "workflow-apk",
storageBucket: "workflow-apk.firebasestorage.app",
messagingSenderId: "637175775346",
appId: "1:637175775346:web:3852adcb6be6c6d1d002eb",
measurementId: "G-VW79Z9JYGY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);