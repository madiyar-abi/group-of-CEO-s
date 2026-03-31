"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Plus, LayoutDashboard, BrainCog, Activity } from 'lucide-react';
import LogoutButton from '@/components/LogoutButton';

export default function CuratorDashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [runningCron, setRunningCron] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: t } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    if (t) setTasks(t);

    const { data: m } = await supabase.from('matches')
      .select('*, tasks(title), volunteers(name)')
      .order('id', { ascending: false });
    if (m) setMatches(m);
  };

  const runAiManager = async () => {
    setRunningCron(true);
    try {
      await fetch('/api/cron/match', { method: 'POST' });
      await fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setRunningCron(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header className="flex items-center justify-between border-b border-neutral-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
              <LayoutDashboard className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Дашборд Куратора</h1>
              <p className="text-sm text-neutral-400">Управление социальными проектами</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={runAiManager}
              disabled={runningCron}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <BrainCog className="w-4 h-4" />
              {runningCron ? 'Запуск...' : 'Авто-Менеджер ИИ'}
            </button>
            <Link href="/curator/new">
              <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Создать задачу
              </button>
            </Link>
            <div className="border-l border-neutral-800 mx-2"></div>
            <LogoutButton />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tasks List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              Мои задачи
            </h2>
            {tasks.length === 0 ? (
              <p className="text-neutral-500 text-sm">У вас пока нет задач.</p>
            ) : (
              tasks.map(task => (
                <div key={task.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-white">{task.title}</h3>
                    <span className="text-xs px-2 py-1 bg-neutral-800 rounded">
                      {task.status}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-400 line-clamp-2 mb-4">{task.description}</p>
                  <p className="text-xs text-neutral-500">Волонтеров требуется: см. Требования</p>
                </div>
              ))
            )}
          </div>

          {/* Matches / AI Manager results */}
          <div className="space-y-4">
             <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <BrainCog className="w-5 h-5 text-purple-500" />
              AI-Менеджер (Авто-мэтчинг)
            </h2>
            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4">
                 <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400 border border-purple-500/30 px-2 py-1 rounded bg-purple-500/10 mb-2 inline-block">Proactive System</span>
               </div>
               <p className="text-sm text-neutral-400 mb-6">
                 Здесь отображаются автоматические подборы кандидатов на ваши задачи через семантический векторный поиск.
               </p>
               
               <div className="space-y-4">
                 {matches.length === 0 ? (
                   <div className="text-center py-8 text-neutral-600 text-sm">
                     Нажмите "Авто-Менеджер", чтобы ИИ начал поиск
                   </div>
                 ) : (
                   matches.map(match => (
                     <div key={match.id} className="bg-neutral-950 border border-neutral-800 rounded-xl p-4">
                       <div className="flex justify-between items-center mb-2">
                         <div className="text-sm font-medium text-white">{match.volunteers?.name} <span className="text-neutral-500 font-normal">для задачи "{match.tasks?.title}"</span></div>
                         <div className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded">Мэтч: {Math.round(match.score * 100)}%</div>
                       </div>
                       
                       <div className="mt-2 bg-neutral-900 border border-neutral-800 rounded p-3 text-xs text-neutral-300">
                         <strong className="text-purple-400 block mb-1">Аргументация ИИ (Trust UI):</strong>
                         {match.reasoning}
                       </div>
                     </div>
                   ))
                 )}
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
