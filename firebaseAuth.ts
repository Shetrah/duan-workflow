// firebaseAuth.ts
import { auth } from "./firebaseConfig";
import {
signInWithEmailAndPassword,
signOut,
onAuthStateChanged,
createUserWithEmailAndPassword,
} from "firebase/auth";

export const login = async (email: string, password: string) => {
return await signInWithEmailAndPassword(auth, email, password);
};

export const register = async (email: string, password: string) => {
  return await createUserWithEmailAndPassword(auth, email, password);
};

export const logout = async () => {
  return await signOut(auth);
};

export const authListener = (callback: (user: any) => void) => {
  return onAuthStateChanged(auth, callback);
};
