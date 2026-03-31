import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://empty.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'empty';
const supabase = createClient(supabaseUrl, supabaseKey);
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    // 1. Находим открытые задачи (имитация фильтра "Горит дедлайн: < 24ч")
    const { data: tasks, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('status', 'open');

    if (taskError || !tasks || tasks.length === 0) {
      return NextResponse.json({ message: 'Нет открытых задач для мэтчинга' });
    }

    const results = [];
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 2. Для каждой задачи ищем подходящих волонтеров
    for (const task of tasks) {
      if (!task.embedding) continue;

      // Вызываем RPC функцию `match_volunteers` для векторного поиска
      const { data: matchedVolunteers, error: matchError } = await supabase.rpc('match_volunteers', {
        query_embedding: task.embedding,
        match_threshold: 0.1, // Подбирается опытным путем (Cosine Similarity 1-distance)
        match_count: 3
      });

      if (matchError) {
        console.error('Vector search error:', matchError);
        continue;
      }

      if (!matchedVolunteers || matchedVolunteers.length === 0) continue;

      // 3. Для каждого найденного волонтера генерируем Explainable AI аргументацию
      for (const vol of matchedVolunteers) {
        
        // Проверяем, не предлагали ли мы его уже
        const { data: existingMatch } = await supabase
           .from('matches')
           .select('id')
           .eq('task_id', task.id)
           .eq('volunteer_id', vol.id)
           .single();

        if (existingMatch) continue; // Уже смэтчили

        const prompt = `
          Ты AI-менеджер платформы волонтеров. Мы нашли подходящего кандидата на задачу через Векторный Поиск.
          Твоя цель - написать ОЧЕНЬ краткую аргументацию (1-2 предложения), почему этот человек идеально подходит.

          Задача: "${task.title}". Описание: ${task.description}
          Навыки: ${(task.hard_skills||[]).join(',')} ${(task.soft_skills||[]).join(',')}
          
          Волонтер: "${vol.name}". О себе: ${vol.bio}
          
          Выдай только текст аргументации, например: "Рекомендуем этого кандидата: его опыт в SMM... идеально закрывает потребность".
        `;

        let reasoning = "Система нашла семантическое совпадение.";
        try {
           const aiRes = await model.generateContent(prompt);
           reasoning = aiRes.response.text();
        } catch (e) {
           console.error('Failed to generate reasoning', e);
        }

        // 4. Записываем в таблицу matches
        const { error: insertError } = await supabase.from('matches').insert([{
           task_id: task.id,
           volunteer_id: vol.id,
           score: vol.similarity,
           reasoning: reasoning,
           status: 'pending' // pending notification/acceptance
        }]);

        if (!insertError) {
           results.push({ task: task.title, volunteer: vol.name, score: vol.similarity, reasoning });
        }
      }
    }

    return NextResponse.json({ success: true, matches: results });

  } catch (err: any) {
    console.error('Cron Match API Error:', err);
    return NextResponse.json({ error: 'Internal server error', details: err.message }, { status: 500 });
  }
}
