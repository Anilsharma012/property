// client/lib/firebase.ts
import { initializeApp, getApp, getApps } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPopup,        // ✅ With (not WIth)
  signInWithRedirect,     // ✅ With (not WIth)
  signInWithPhoneNumber,
  onAuthStateChanged,
  type ConfirmationResult,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ✅ Correct config
export const firebaseConfig = {
  apiKey: "AIzaSyAAB9dXWrymvyJSrE8Qg3Op4vXQMEtv2hw",
  authDomain: "aashish-properties.firebaseapp.com",
  projectId: "aashish-properties",
  storageBucket: "aashish-properties.appspot.com", // <-- FIXED
  messagingSenderId: "1074799820866",
  appId: "1:1074799820866:web:60035a614911eb876faddb",
  measurementId: "G-WJS8TWNW00",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);               // ✅ many files expect 'db'
export const googleProvider = new GoogleAuthProvider();

// (optional) analytics only in browser
export const initAnalyticsSafely = async () => {
  if (typeof window !== "undefined") {
    try {
      const { getAnalytics } = await import("firebase/analytics");
      getAnalytics(app);
    } catch {}
  }
};

// -------- Google sign-in ----------
export async function signInWithGoogle() {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch {
    // iframe / popup blocked → redirect fallback
    await signInWithRedirect(auth, googleProvider);
  }
}

// -------- Phone OTP helpers -------
let _recaptcha: RecaptchaVerifier | null = null;
let _confirmation: ConfirmationResult | null = null;

export function initInvisibleRecaptcha(containerId = "recaptcha-container") {
  if (typeof window === "undefined") return null;
  if (_recaptcha) return _recaptcha;
  _recaptcha = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
  return _recaptcha;
}

export async function sendOtp(phoneE164: string) {
  if (!_recaptcha) initInvisibleRecaptcha("recaptcha-container");
  if (!_recaptcha) throw new Error("reCAPTCHA not initialized");
  _confirmation = await signInWithPhoneNumber(auth, phoneE164, _recaptcha);
  return true;
}

export async function verifyOtp(code: string) {
  if (!_confirmation) throw new Error("No OTP started");
  const cred = await _confirmation.confirm(code);
  return cred.user;
}

export function onAuth(cb: (u: any) => void) {
  return onAuthStateChanged(auth, cb);
}
