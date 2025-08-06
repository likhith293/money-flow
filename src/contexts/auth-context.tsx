
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If auth is not initialized, don't do anything.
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
  }, []);

  useEffect(() => {
    // Do not redirect if auth is not available or we are still loading.
    if (loading || !auth) return;

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!user && !isAuthPage) {
      router.push('/login');
    } else if (user && isAuthPage) {
      router.push('/');
    }
  }, [user, loading, pathname, router]);


  if (loading) {
    return (
        <div className="flex h-screen items-center justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
        </div>
    );
  }

  // If firebase is not configured, we just render the children.
  // This is useful for environments where you don't have firebase config.
  if (!auth) {
      const isAuthPage = pathname === '/login' || pathname === '/signup';
      if (!isAuthPage) {
          // Render a simple message on protected pages
          return (
            <div className="flex h-screen items-center justify-center text-center">
                <div>
                    <h1 className="text-2xl font-bold">Firebase Not Configured</h1>
                    <p className="text-muted-foreground">Please add your Firebase credentials to a <code>.env.local</code> file to enable authentication.</p>
                </div>
            </div>
          )
      }
  }


  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
