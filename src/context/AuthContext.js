import React, { createContext, useContext, useEffect, useState } from "react";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let unsubscribeAdmin = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeAdmin();

      setCurrentUser(user);
      setIsAdmin(false);

      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const adminRef = doc(db, "admins", user.uid);

      unsubscribeAdmin = onSnapshot(
        adminRef,
        (snapshot) => {
          const authorized =
            snapshot.exists() && snapshot.data().enabled === true;

          setIsAdmin(authorized);
          setLoading(false);

          if (!authorized) {
            setAuthError("Your account does not have admin access.");

            signOut(auth).catch(console.error);
          } else {
            setAuthError("");
          }
        },
        (error) => {
          console.error(error);

          setIsAdmin(false);
          setLoading(false);

          setAuthError("Unable to verify admin permissions.");

          signOut(auth).catch(console.error);
        },
      );
    });

    return () => {
      unsubscribeAuth();
      unsubscribeAdmin();
    };
  }, []);

  async function login(email, password) {
    setAuthError("");

    return signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    setAuthError("");
    return signOut(auth);
  }

  const value = {
    currentUser,
    isAdmin,
    loading,
    authError,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
