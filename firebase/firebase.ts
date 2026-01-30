import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAOguyakGWZRsxyMhg5T4erp9caAFUBnfU",
  authDomain: "shop-237e4.firebaseapp.com",
  projectId: "shop-237e4",
  storageBucket: "shop-237e4.appspot.com",
  messagingSenderId: "446127940392",
  appId: "1:446127940392:web:f56444648c9387adfa261d",
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
