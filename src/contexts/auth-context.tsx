
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, isFirebaseConfigured: false });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isFirebaseConfigured) {
        setLoading(false);
        return;
    }
    if (!auth) {
        setLoading(false);
        console.error("Firebase Auth is not initialized. Check your Firebase config.");
        return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isFirebaseConfigured]);

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!isFirebaseConfigured && !isAuthPage) {
        router.push('/login');
        return;
    }

    if (isFirebaseConfigured) {
        if (!user && !isAuthPage) {
          router.push('/login');
        } else if (user && isAuthPage) {
          router.push('/');
        }
    }

  }, [user, loading, pathname, router, isFirebaseConfigured]);


  if (loading) {
    return (
        <div className="flex h-screen items-center justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
        </div>
    );
  }

  return <AuthContext.Provider value={{ user, loading, isFirebaseConfigured }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
