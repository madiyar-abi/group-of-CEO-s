"use client";

import { supabase } from '@/lib/supabase';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <button 
      onClick={handleLogout}
      className="p-2 text-neutral-500 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-colors flex items-center gap-2 border border-transparent hover:border-red-500/30"
      title="Выйти из аккаунта"
    >
      <LogOut className="w-5 h-5" />
      <span className="text-sm font-medium hidden sm:inline">Выйти</span>
    </button>
  );
}
