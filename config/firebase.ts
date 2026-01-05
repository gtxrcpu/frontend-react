import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore, CACHE_SIZE_UNLIMITED } from 'firebase/firestore';
import { getMessaging, isSupported } from 'firebase/messaging';
import { Platform } from 'react-native';

const firebaseConfig = {
    apiKey: "AIzaSyACCXCIyHPrDxqVaFkQbyMUEAd5h8dS1H0",
    authDomain: "uas-react-39a53.firebaseapp.com",
    projectId: "uas-react-39a53",
    storageBucket: "uas-react-39a53.firebasestorage.app",
    messagingSenderId: "727135574990",
    appId: "1:727135574990:web:dd7491e78f539a6ed0699f",
    measurementId: "G-C2MNJRBCT9"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with proper settings for React Native
let db: ReturnType<typeof getFirestore>;
try {
    if (Platform.OS === 'web') {
        // For web, use default initialization
        db = getFirestore(app);
    } else {
        // For React Native (iOS/Android), use memory cache only
        db = initializeFirestore(app, {
            cacheSizeBytes: CACHE_SIZE_UNLIMITED,
        });
    }
} catch (error) {
    // If already initialized, get the existing instance
    db = getFirestore(app);
}

// Initialize Firebase Cloud Messaging (for web only)
let messaging: any = null;
if (typeof window !== 'undefined') {
    isSupported().then((supported) => {
        if (supported) {
            messaging = getMessaging(app);
        }
    }).catch(() => {
        // Silently fail if messaging is not supported
    });
}

export { db, messaging };
export default app;
