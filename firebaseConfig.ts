
/**
 * DIQQAT: Sayt ishlashi uchun Firebase Console'dan olingan kodlarni 
 * pastdagi "placeholder" o'rniga qo'yishingiz SHART.
 */

export const firebaseConfig = {
  // Vercel Settings -> Environment Variables qismiga qo'shish tavsiya etiladi
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || "AIzaSy-BU-YERGA-O'Z-KEYINGIZNI-QO'YING",
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || "loyiha-id.firebaseapp.com",
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || "loyiha-id",
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || "loyiha-id.appspot.com",
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef"
};
