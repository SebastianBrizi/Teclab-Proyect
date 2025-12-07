import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getFirestore, Firestore } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-storage.js";

// https://firebase.google.com/docs/web/setup#available-libreries

const firebaseConfig = {
  apiKey: "AIzaSyDHfTZUMVeS6HBvi4QFyapBLPB4aHSadyo",
  authDomain: "inmobiliariateclab-b48e0.firebaseapp.com",
  projectId: "inmobiliariateclab-b48e0",
  storageBucket: "inmobiliariateclab-b48e0.firebasestorage.app",
  messagingSenderId: "54830543346",
  appId: "1:54830543346:web:7eb4e61876a6ca1adffb6b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage, app };
console.log("Conexión a firebase establecida correctamente.")
