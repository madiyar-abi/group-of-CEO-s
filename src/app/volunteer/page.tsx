"use client";

import { useState, useEffect } from 'react';
import { User, Target, Brain, ArrowRight, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import LogoutButton from '@/components/LogoutButton';

export default function VolunteerDashboard() {
  const [profile, setProfile] = useState({ name: '', bio: '', hard_skills: '', soft_skills: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      // 1. Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        
        // 2. Fetch existing volunteer profile
        const { data: vProfile } = await supabase
          .from('volunteers')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (vProfile) {
          setProfile({
            name: vProfile.name || '',
            bio: vProfile.bio || '',
            hard_skills: (vProfile.hard_skills || []).join(', '),
            soft_skills: (vProfile.soft_skills || []).join(', ')
          });
        }
      }
      setFetching(false);

      // 3. Load tasks
      const { data } = await supabase.from('tasks').select('*').eq('status', 'open').order('created_at', { ascending: false });
      if (data) setTasks(data);
    }
    
    loadData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    const dataToSend = {
      id: userId, // CRITICAL: Link record to the current user
      name: profile.name,
      bio: profile.bio,
      hard_skills: profile.hard_skills.split(',').map(s => s.trim()).filter(Boolean),
      soft_skills: profile.soft_skills.split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
      const res = await fetch('/api/volunteers/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend)
      });
      if (res.ok) {
        setSaved(true);
        const data = await res.json();
        if (data.volunteer?.id) {
          localStorage.setItem('volunteer_id', data.volunteer.id);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-neutral-800 pb-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Logo" width={40} height={40} className="rounded-xl" />
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Кабинет Волонтёра</h1>
              <p className="text-sm text-neutral-400">Sun Proactive</p>
            </div>
          </div>
          <LogoutButton />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile Setup Col */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Мой профиль
              </h2>
              <p className="text-sm text-neutral-400 mb-6">
                Заполните навыки, чтобы наш ИИ мог подобрать для вас идеальные задачи. 
                <span className="block mt-2 px-3 py-2 bg-neutral-800/50 rounded-lg text-xs border border-neutral-700">
                  <Lightbulb className="w-3 h-3 inline mr-1 text-yellow-500"/>
                  <strong>Trust UI:</strong> Ваши интересы и навыки анализируются с помощью <code className="text-orange-400">text-embedding-004</code> для семантического поиска.
                </span>
              </p>
              
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Как вас зовут?</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={e => setProfile({...profile, name: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                    placeholder="Алексей"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">О себе (интересы, цели)</label>
                  <textarea
                    value={profile.bio}
                    onChange={e => setProfile({...profile, bio: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors h-24 resize-none"
                    placeholder="Люблю организовывать мероприятия, хочу сделать город чище"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Hard Skills (через запятую)</label>
                  <input
                    type="text"
                    value={profile.hard_skills}
                    onChange={e => setProfile({...profile, hard_skills: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                    placeholder="SMM, Дизайн, Оказание первой помощи"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-400 mb-1">Soft Skills (через запятую)</label>
                  <input
                    type="text"
                    value={profile.soft_skills}
                    onChange={e => setProfile({...profile, soft_skills: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                    placeholder="Коммуникабельность, Лидерство"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 rounded-lg text-sm transition-all disabled:opacity-50"
                >
                  {loading ? 'Генерация вектора AI...' : 'Сохранить профиль'}
                </button>
                {saved && (
                  <p className="text-xs text-green-500 text-center">Профиль сохранен и векторизован!</p>
                )}
              </form>
            </div>
          </div>

          {/* Tasks Col */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-500" />
              Доступные задачи
            </h2>
            
            <div className="grid gap-4">
               {tasks.length === 0 ? (
                 <div className="text-center py-12 text-neutral-500">
                   Пока нет открытых задач
                 </div>
               ) : (
                 tasks.map(task => (
                   <Link href={`/volunteer/tasks/${task.id}`} key={task.id}>
                     <div className="group bg-neutral-900 border border-neutral-800 hover:border-purple-500/50 rounded-2xl p-6 transition-all cursor-pointer relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-purple-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       <div className="flex justify-between items-start mb-4">
                         <h3 className="text-lg font-medium text-white group-hover:text-purple-400 transition-colors">{task.title}</h3>
                         <div className="flex gap-2">
                           <span className="px-2 py-1 bg-neutral-800 rounded text-xs text-neutral-400">{task.date || 'Дата не указана'}</span>
                         </div>
                       </div>
                       <p className="text-sm text-neutral-400 line-clamp-2 mb-4">{task.description}</p>
                       <div className="flex flex-wrap gap-2 mb-4">
                          {[...(task.hard_skills || []), ...(task.soft_skills || [])].map((skill, i) => (
                            <span key={i} className="px-2 py-1 bg-orange-500/10 text-orange-400 rounded border border-orange-500/20 text-xs">
                              {skill}
                            </span>
                          ))}
                       </div>
                       <div className="flex items-center text-sm text-purple-400 font-medium">
                         Открыть и задать вопрос ИИ <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                       </div>
                     </div>
                   </Link>
                 ))
               )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
