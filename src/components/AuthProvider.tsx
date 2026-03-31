"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@supabase/supabase-js';

type AuthContextType = {
  user: User | null;
  role: 'curator' | 'volunteer' | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, role: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'curator' | 'volunteer' | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // 1. Get initial session
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      handleAuthChange(session?.user ?? null);
      
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        handleAuthChange(session?.user ?? null);
      });

      return () => {
        subscription.unsubscribe();
      };
    };

    initAuth();
  }, []);

  const handleAuthChange = (currentUser: User | null) => {
    if (currentUser) {
      setUser(currentUser);
      const userRole = currentUser.user_metadata?.role || null;
      setRole(userRole);
    } else {
      setUser(null);
      setRole(null);
    }
    setLoading(false);
  };

  // Route protection
  useEffect(() => {
    if (loading) return;

    const isAuthRoute = pathname === '/login' || pathname === '/';
    const isCuratorRoute = pathname?.startsWith('/curator');
    const isVolunteerRoute = pathname?.startsWith('/volunteer');

    if (!user && (isCuratorRoute || isVolunteerRoute)) {
      // Not logged in -> redirect to login
      router.push('/login');
    } else if (user) {
      const activeRole = role || 'volunteer'; // Fallback to volunteer if somehow missing
      
      if (isAuthRoute) {
        // Logged in, trying to access home/login -> redirect to their dashboard
        if (activeRole === 'curator') {
          router.push('/curator');
        } else {
          router.push('/volunteer');
        }
      } else if (isCuratorRoute && activeRole !== 'curator') {
         // Wrong role
         router.push('/volunteer');
      } else if (isVolunteerRoute && activeRole !== 'volunteer') {
         router.push('/curator');
      }
    }
  }, [user, role, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center relative overflow-hidden">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
         <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-purple-500 animate-spin"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
        {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
