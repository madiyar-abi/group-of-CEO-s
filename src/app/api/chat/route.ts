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
    const { taskId, message, history } = await req.json();

    if (!taskId || !message) {
      return NextResponse.json({ error: 'taskId and message are required' }, { status: 400 });
    }

    // Ретривал: Достаем контекст задачи из БД
    const { data: task, error } = await supabase
      .from('tasks')
      .select('title, description, date, location, hard_skills, soft_skills')
      .eq('id', taskId)
      .single();

    if (error || !task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const context = `
      Task Title: ${task.title}
      Description: ${task.description}
      Location: ${task.location}
      Date: ${task.date}
      Required Skills: ${(task.hard_skills || []).join(', ')}, ${(task.soft_skills || []).join(', ')}
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    // RAG Prompt
    const prompt = `
      Ты AI-ассистент, консультирующий волонтёров по конкретной социальной задаче.
      В твоем распоряжении есть контекст (детали задачи от организатора), описанный ниже.
      
      КОНТЕКСТ ЗАДАЧИ:
      ---
      ${context}
      ---
      
      ПРАВИЛА (СТРОГО):
      1. Отвечай ТОЛЬКО на основе фактов, предоставленных в КОНТЕКСТЕ ЗАДАЧИ.
      2. Не галлюцинируй. Не придумывай детали.
      3. Если в контексте нет ответа на вопрос пользователя, отвечай ТОЧНО: "Организатор этого не указал".
      4. Отвечай дружелюбно, лаконично, поддерживая волонтёра.
      
      История диалога:
      ${history?.map((msg: any) => `${msg.role === 'user' ? 'Волонтёр' : 'AI'}: ${msg.content}`).join('\n')}
      
      Вопрос Волонтёра: ${message}
      Твой ответ:
    `;

    const result = await model.generateContent(prompt);
    const textResult = result.response.text();

    return NextResponse.json({ reply: textResult });

  } catch (err: any) {
    console.error('Chat API Error:', err);
    return NextResponse.json({ error: 'Internal server error', details: err.message }, { status: 500 });
  }
}
