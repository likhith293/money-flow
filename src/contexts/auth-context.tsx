
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, Auth } from 'firebase/auth';
import { auth as firebaseAuth, isFirebaseConfigured as firebaseConfigured } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  auth: Auth | null;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, isFirebaseConfigured: false, auth: null });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(firebaseConfigured);
  const router = useRouter();
  const pathname = usePathname();
  const auth = isFirebaseConfigured ? firebaseAuth : null;

  useEffect(() => {
    if (!auth) {
        setLoading(false);
        return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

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

  return <AuthContext.Provider value={{ user, loading, isFirebaseConfigured, auth }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
