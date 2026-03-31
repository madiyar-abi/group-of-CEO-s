"use client";

import { useState } from "react";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import Image from "next/image";

export default function CuratorNewTask() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const curator_id = session?.user?.id;

      const res = await fetch("/api/tasks/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, curator_id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error((data.error || "Что-то пошло не так при создании задачи") + (data.details ? ` (${data.details})` : ""));
      }

      setResult(data.task);
      setText(""); // Очищаем форму при успехе
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 flex flex-col items-center justify-center p-4 sm:p-8 font-sans selection:bg-indigo-500/30">
      {/* Динамический фон */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl mx-auto">
        {/* Шапка с логотипом и кнопкой назад */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Logo" width={36} height={36} className="rounded-xl" />
            <span className="text-sm font-semibold text-white">Sun Proactive</span>
          </div>
          <Link href="/curator" className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-600 px-4 py-2 rounded-full transition-all">
            <ArrowLeft className="w-4 h-4" />
            Назад в дашборд
          </Link>
        </div>

        {/* Заголовок */}
        <div className="mb-8 text-center sm:text-left animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-sm font-medium mb-4 backdrop-blur-md">
             <Sparkles className="w-4 h-4" />
             AI-Интервьюер
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
            Создание задачи
          </h1>
          <p className="text-base sm:text-lg text-slate-400 font-light">
            Опишите что необходимо сделать свободным текстом. Наш ИИ (Gemini) автоматически структурирует данные и найдёт подходящих исполнителей.
          </p>
        </div>

        {/* Форма */}
        <div className="relative group animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/30 to-purple-500/30 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200" />
          <form 
            onSubmit={handleSubmit} 
            className="relative bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl"
          >
            <div className="relative">
              <label htmlFor="task" className="sr-only">Описание</label>
              <textarea
                id="task"
                rows={5}
                required
                disabled={loading}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Мне нужен волонтер на эту субботу, чтобы помочь с конференцией. Обязателен английский язык, коммуникабельность и опыт работы с людьми..."
                className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 text-base rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none disabled:opacity-50"
              />
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-slate-400 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Gemini готов к обработке
              </div>
              <button
                type="submit"
                disabled={loading || !text.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white font-medium px-6 py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Анализируем...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Извлечь структуру
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Состояния загрузки / Ошибки / Успеха */}
        <div className="mt-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-start gap-3 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-300">Ошибка операции</h4>
                <p className="font-light text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-xl backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-3 mb-6">
                 <CheckCircle2 className="w-6 h-6 text-green-400" />
                 <h3 className="text-xl font-medium text-green-300">Успешно структурировано и сохранено!</h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled">
                  <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Название (Title)</span>
                  <p className="text-slate-200">{result.title}</p>
                </div>
                
                {result.date && (
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled">
                    <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Дата и время</span>
                    <p className="text-slate-200">{result.date}</p>
                  </div>
                )}
                
                {result.location && (
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled">
                    <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Локация</span>
                    <p className="text-slate-200">{result.location}</p>
                  </div>
                )}

                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled sm:col-span-2">
                  <span className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Описание задачи</span>
                  <p className="text-slate-300 font-light text-sm leading-relaxed">{result.description}</p>
                </div>

                {Array.isArray(result.hard_skills) && result.hard_skills.length > 0 && (
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled sm:col-span-2">
                    <span className="block text-xs uppercase tracking-wider text-slate-500 mb-3">Hard Skills</span>
                    <div className="flex flex-wrap gap-2">
                      {result.hard_skills.map((skill: string, idx: number) => (
                         <span key={idx} className="px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-xs border border-indigo-500/20">
                           {skill}
                         </span>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(result.soft_skills) && result.soft_skills.length > 0 && (
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5 disabled sm:col-span-2">
                    <span className="block text-xs uppercase tracking-wider text-slate-500 mb-3">Soft Skills</span>
                    <div className="flex flex-wrap gap-2">
                      {result.soft_skills.map((skill: string, idx: number) => (
                         <span key={idx} className="px-2.5 py-1 rounded-md bg-purple-500/20 text-purple-300 text-xs border border-purple-500/20">
                           {skill}
                         </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
