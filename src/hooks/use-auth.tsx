
"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import { getAuth, onAuthStateChanged, User, getIdToken } from 'firebase/auth';
import { app } from '@/lib/firebase';

const auth = getAuth(app);

export const AuthContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });

async function setSessionCookie(idToken: string) {
    const response = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
    });
    if (!response.ok) {
        console.error('Failed to set session cookie');
    }
}

async function clearSessionCookie() {
    await fetch('/api/auth/session', { method: 'DELETE' });
}


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setLoading(false);
      if (user) {
        const idToken = await getIdToken(user, true);
        await setSessionCookie(idToken);
      } else {
        await clearSessionCookie();
      }
    });

    return () => unsubscribe();
  }, []);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
