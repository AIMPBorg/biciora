import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import {
  auth,
  getStandaloneUrl,
  isEmbeddedIframe,
  signInWithGooglePopup,
} from '../../lib/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signingIn: boolean;
  needsStandaloneBrowser: boolean;
  standaloneUrl: string;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signingIn: false,
  needsStandaloneBrowser: false,
  standaloneUrl: '',
  authError: null,
  signIn: async () => null,
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [needsStandaloneBrowser, setNeedsStandaloneBrowser] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setNeedsStandaloneBrowser(isEmbeddedIframe());
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        setAuthError(null);
      }
    });
    return () => unsub();
  }, []);

  const signIn = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    const res = await signInWithGooglePopup();
    setSigningIn(false);
    if (res.needsStandaloneBrowser) {
      setNeedsStandaloneBrowser(true);
    }
    if (res.errorCode && !res.user) {
      setAuthError(res.errorCode);
    }
    return res.user;
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signingIn,
        needsStandaloneBrowser,
        standaloneUrl: typeof window !== 'undefined' ? getStandaloneUrl() : '',
        authError,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
