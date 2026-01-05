import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

// GANTI dengan config dari Firebase Console (Project settings → Web app)
const firebaseConfig = {
  apiKey: "AIzaSyA4DhGNRu7pLMuE_y9Gvikqxgy47Fq9zVE",
  authDomain: "khs-mahasiswa-cc1c9.firebaseapp.com",
  projectId: "khs-mahasiswa-cc1c9",
  storageBucket: "khs-mahasiswa-cc1c9.firebasestorage.app",
  messagingSenderId: "761904269367",
  appId: "1:761904269367:web:77c5873da82ecbd32997b2",
};

const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
export const auth = getAuth(app);
