"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Send, Sparkles, MapPin, Calendar, Camera } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function VolunteerTaskDetail() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;
  
  const [task, setTask] = useState<any>(null);
  const [chat, setChat] = useState<{role: 'user'|'assistant', content: string}[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function fetchTask() {
      const { data } = await supabase.from('tasks').select('*').eq('id', taskId).single();
      if (data) setTask(data);
    }
    fetchTask();
  }, [taskId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newChat = [...chat, { role: 'user' as const, content: message }];
    setChat(newChat);
    setMessage('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, message, history: chat })
      });
      const data = await res.json();
      if (data.reply) {
        setChat([...newChat, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setChat([...newChat, { role: 'assistant', content: 'Ошибка соединения с ИИ-консультантом.' }]);
    } finally {
      setSending(false);
    }
  };

  if (!task) return <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Шапка с логотипом и кнопкой назад */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Logo" width={36} height={36} className="rounded-xl" />
            <span className="text-sm font-semibold text-white">Sun Proactive</span>
          </div>
          <Link href="/volunteer" className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-600 px-4 py-2 rounded-full transition-all">
            <ArrowLeft className="w-4 h-4" />
            Назад к задачам
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Task Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8">
              <h1 className="text-3xl font-bold text-white mb-4">{task.title}</h1>
              
              <div className="flex flex-wrap gap-4 mb-8">
                {task.date && (
                  <div className="flex items-center text-neutral-400 bg-neutral-950 px-3 py-1.5 rounded-lg text-sm border border-neutral-800">
                    <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                    {task.date}
                  </div>
                )}
                {task.location && (
                  <div className="flex items-center text-neutral-400 bg-neutral-950 px-3 py-1.5 rounded-lg text-sm border border-neutral-800">
                    <MapPin className="w-4 h-4 mr-2 text-orange-500" />
                    {task.location}
                  </div>
                )}
              </div>

              <div className="prose prose-invert max-w-none mb-8">
                <p className="text-neutral-300 leading-relaxed">{task.description}</p>
              </div>

              <div className="space-y-4 border-t border-neutral-800 pt-6">
                <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wider">Требуемые навыки</h3>
                <div className="flex flex-wrap gap-2">
                  {(task.hard_skills || []).map((skill: string, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg text-sm">{skill}</span>
                  ))}
                  {(task.soft_skills || []).map((skill: string, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg text-sm">{skill}</span>
                  ))}
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-neutral-800">
                <Link href={`/volunteer/tasks/${taskId}/verify`}>
                  <button className="flex items-center justify-center w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl transition-colors font-medium border border-neutral-700">
                    <Camera className="w-5 h-5 mr-2 text-green-400" />
                    Завершить задачу и загрузить фото-отчет
                  </button>
                </Link>
                <p className="text-center text-xs text-neutral-500 mt-2">Ревью через Computer Vision</p>
              </div>
            </div>
          </div>

          {/* AI Chatbot (RAG) */}
          <div className="lg:col-span-1 h-[600px] flex flex-col bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-neutral-800/50 border-b border-neutral-800 p-4 shrink-0">
              <h2 className="text-white font-medium flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                AI-Консультант (RAG)
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Отвечаю строго по тексту задачи во избежание галлюцинаций.</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 items-end flex flex-col">
              {chat.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-center px-4">
                  <p className="text-sm text-neutral-500">Задайте вопрос по задаче, например:<br/>"Нужны ли свои инструменты?"</p>
                </div>
              ) : (
                chat.map((msg, i) => (
                  <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                    msg.role === 'user' 
                      ? 'bg-orange-500 text-white self-end rounded-br-none' 
                      : 'bg-neutral-800 text-neutral-200 self-start border border-neutral-700 rounded-bl-none'
                  }`}>
                    {msg.content}
                  </div>
                ))
              )}
              {sending && (
                <div className="max-w-[85%] bg-neutral-800 border border-neutral-700 text-neutral-400 self-start rounded-2xl rounded-bl-none px-4 py-2 text-sm animate-pulse">
                  Анализирую текст задачи...
                </div>
              )}
            </div>
            
            <div className="p-4 bg-neutral-950 shrink-0">
              <form onSubmit={handleSendMessage} className="relative flex items-center">
                <input
                  type="text"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Задайте вопрос..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors placeholder:text-neutral-600"
                />
                <button 
                  type="submit" 
                  disabled={sending || !message.trim()}
                  className="absolute right-2 p-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
