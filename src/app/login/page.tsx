"use client";

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Loader2, PlayCircle, HeartHandshake } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const initMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initRole = searchParams.get('role') === 'curator' ? 'curator' : 'volunteer';

  const [mode, setMode] = useState<'login' | 'register'>(initMode);
  const [role, setRole] = useState<'curator' | 'volunteer'>(initRole);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role,
            }
          }
        });
        if (error) throw error;
        
        if (data.session) {
           const activeRole = data.user?.user_metadata?.role || role;
           window.location.href = activeRole === 'curator' ? '/curator' : '/volunteer';
        } else {
           // Session is null -> Email confirmation might be silently required by Supabase!
           setErrorMsg('Регистрация успешна! Если вход не произошел, проверьте email для подтверждения.');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        
        if (data.session) {
           const activeRole = data.user?.user_metadata?.role || 'volunteer';
           window.location.href = activeRole === 'curator' ? '/curator' : '/volunteer';
        }
      }
    } catch (err: any) {
      console.error(err);
      
      let errMsg = err.message || 'Ошибка авторизации. Попробуйте еще раз.';
      // Friendly translation of Supabase rate limit error
      if (errMsg.toLowerCase().includes('rate limit')) {
         errMsg = 'Слишком много попыток в минуту. Подождите пару минут и попробуйте снова! (Для админа: отключите Rate Limits в Supabase Dashboard -> Authentication)';
      }
      
      setErrorMsg(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        <div className="flex items-center gap-3 mb-6">
          <Image src="/logo.png" alt="Logo" width={44} height={44} className="rounded-xl" />
          <span className="text-lg font-bold text-white">Sun Proactive</span>
        </div>

        <Link href="/" className="inline-flex items-center text-sm font-medium text-neutral-500 hover:text-white mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          На главную
        </Link>
        
        <div className="bg-neutral-900/50 backdrop-blur-md border border-neutral-800 rounded-3xl p-8 shadow-[0_0_80px_rgba(0,0,0,0.5)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 via-red-500 to-purple-600"></div>

          <h2 className="text-3xl font-extrabold text-white mb-2">
            {mode === 'login' ? 'С возвращением' : 'Создать аккаунт'}
          </h2>
          <p className="text-neutral-400 mb-8">
            {mode === 'login' 
              ? 'Войдите в свой профиль Sun Proactive' 
              : 'Присоединяйтесь к умной координации проектов'}
          </p>

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-400 rounded-xl text-sm break-words">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Ваша роль на платформе</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('curator')}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${role === 'curator' ? 'bg-blue-500/10 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'}`}
                    >
                      <PlayCircle className={`w-6 h-6 mb-2 ${role === 'curator' ? 'text-blue-400' : 'text-neutral-500'}`} />
                      <span className={`text-sm font-bold ${role === 'curator' ? 'text-blue-400' : 'text-neutral-500'}`}>Куратор</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('volunteer')}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${role === 'volunteer' ? 'bg-orange-500/10 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.3)]' : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'}`}
                    >
                       <HeartHandshake className={`w-6 h-6 mb-2 ${role === 'volunteer' ? 'text-orange-400' : 'text-neutral-500'}`} />
                      <span className={`text-sm font-bold ${role === 'volunteer' ? 'text-orange-400' : 'text-neutral-500'}`}>Волонтёр</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Имя / Название</label>
                  <input 
                    type="text" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                    placeholder="Алексей Воробьев"
                  />
                </div>
              </>
            )}

            <div>
               <label className="block text-sm font-medium text-neutral-400 mb-2">Email</label>
               <input 
                 type="email" 
                 required 
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                 placeholder="name@example.com"
               />
            </div>

            <div>
               <label className="block text-sm font-medium text-neutral-400 mb-2">Пароль</label>
               <input 
                 type="password" 
                 required 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                 placeholder="••••••••"
               />
            </div>

            <button
               type="submit"
               disabled={loading}
               className="w-full bg-white hover:bg-neutral-200 text-neutral-900 font-bold rounded-xl px-4 py-3 mt-4 transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? 'Войти' : 'Зарегистрироваться')}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-neutral-500">
            {mode === 'login' ? (
              <p>Нет аккаунта? <button onClick={() => setMode('register')} className="text-purple-400 hover:text-purple-300 font-medium">Создать</button></p>
            ) : (
              <p>Уже есть аккаунт? <button onClick={() => setMode('login')} className="text-purple-400 hover:text-purple-300 font-medium">Войти</button></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
