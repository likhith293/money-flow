
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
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
  const isFirebaseConfigured = !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  useEffect(() => {
    // If firebase is not configured, don't do anything for auth.
    if (!isFirebaseConfigured) {
        setLoading(false);
        return;
    }
    
    // This will return a function to unsubscribe from the listener
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    // Cleanup the subscription on unmount
    return () => unsubscribe();
  }, [isFirebaseConfigured]);

  useEffect(() => {
    // Don't redirect if we are still loading, or if firebase is not configured
    if (loading || !isFirebaseConfigured) return;

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!user && !isAuthPage) {
      router.push('/login');
    } else if (user && isAuthPage) {
      router.push('/');
    }
  }, [user, loading, pathname, router, isFirebaseConfigured]);


  if (loading) {
    return (
        <div className="flex h-screen items-center justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
        </div>
    );
  }

  // If firebase is not configured, and we are not on an auth page, render the auth page
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if (!isFirebaseConfigured && !isAuthPage) {
      router.push('/login');
      return null; // or a loading spinner
  }

  return <AuthContext.Provider value={{ user, loading, isFirebaseConfigured }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
