"use client";

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Brain, HeartHandshake, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="absolute top-6 right-6 md:right-12 z-20 flex items-center gap-4">
        <Link href="/login?mode=login" className="px-5 py-2 text-sm font-bold text-white bg-neutral-900 border border-neutral-700 hover:border-neutral-500 rounded-full transition-all">
          Log In
        </Link>
        <Link href="/login?mode=register" className="px-5 py-2 text-sm font-bold text-neutral-900 bg-white hover:bg-neutral-200 rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]">
          Sign In
        </Link>
      </div>

      <div className="max-w-3xl text-center space-y-8 z-10 w-full">
        <div className="flex items-center justify-center gap-4 mb-2">
          <Image src="/logo.png" alt="Sun Proactive Logo" width={72} height={72} className="rounded-2xl" />
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-purple-600 tracking-tight">
          Sun Proactive
        </h1>
        <p className="text-xl md:text-2xl text-neutral-400 font-medium max-w-2xl mx-auto leading-relaxed">
          AI-инфраструктура для умной координации социальных проектов и поиска талантов.
        </p>
        
        <div className="mt-16 text-left max-w-4xl mx-auto space-y-12">
          {/* The Solution */}
          <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-8 backdrop-blur-sm shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-500" />
              Наше решение
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 hover:border-purple-500/50 transition-colors">
                <h3 className="font-semibold text-white mb-2 text-lg">Autonomous AI-Менеджер</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">Система сама сопоставляет волонтеров с задачами на основе семантического векторного поиска, исключая ручной труд кураторов.</p>
              </div>
              <div className="p-5 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 hover:border-orange-500/50 transition-colors">
                <h3 className="font-semibold text-white mb-2 text-lg">RAG Консультант</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">Интегрированный ИИ отвечает на вопросы волонтеров, опираясь строго на текстовые инструкции конкретной задачи.</p>
              </div>
              <div className="p-5 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 hover:border-green-500/50 transition-colors">
                <h3 className="font-semibold text-white mb-2 text-lg">Computer Vision Ревью</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">Нейронная сеть автоматически валидирует качество выполненной работы по фотоотчетам, принимая или отклоняя их прямо в UI.</p>
              </div>
              <div className="p-5 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 hover:border-blue-500/50 transition-colors">
                <h3 className="font-semibold text-white mb-2 text-lg">Trust UI</h3>
                <p className="text-sm text-neutral-400 leading-relaxed">Абсолютная прозрачность алгоритмов: интерфейс всегда объясняет пользователю, *почему* ИИ принял именно такое решение.</p>
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-3xl text-center shadow-lg">
              <Zap className="w-8 h-8 text-yellow-500 mb-3" />
              <h3 className="text-white font-bold mb-1">Архитектура</h3>
              <p className="text-xs text-neutral-500">Next.js 15 (App Router), React 19, Server Components.</p>
            </div>
            <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-3xl text-center shadow-lg">
              <HeartHandshake className="w-8 h-8 text-blue-500 mb-3" />
              <h3 className="text-white font-bold mb-1">Backend & Auth</h3>
              <p className="text-xs text-neutral-500">Supabase (PostgreSQL), pgvector для эмбеддингов, Auth UI.</p>
            </div>
            <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-3xl text-center shadow-lg">
              <ArrowRight className="w-8 h-8 text-orange-500 mb-3 -rotate-45" />
              <h3 className="text-white font-bold mb-1">ИИ Стек</h3>
              <p className="text-xs text-neutral-500">Gemini 2.5 Pro (Vision + Text), Google AI Embeddings.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
