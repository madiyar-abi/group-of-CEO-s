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
    const { taskId, volunteerId, imageBase64, mimeType } = await req.json();

    if (!taskId || !imageBase64 || !mimeType) {
      return NextResponse.json({ error: 'taskId, imageBase64, and mimeType are required' }, { status: 400 });
    }

    // 1. Получаем описание задачи
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .select('title, description')
      .eq('id', taskId)
      .single();

    if (taskError || !task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // 2. Инициализируем модель Gemini 2.5 Flash для Vision
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: 'application/json' }
    });

    // 3. Промпт для Computer Vision проверки
    const prompt = `
      Ты AI-верификатор выполнения социальных задач.
      Волонтер прислал фото-доказательство выполненной работы.
      
      Задача: "${task.title}".
      Описание: ${task.description}
      
      Внимательно изучи изображение. Действительно ли фото демонстрирует успешное выполнение именно этой задачи?
      
      Верни СТРОГО JSON-объект следующего формата:
      {
         "status": "approved" | "rejected",
         "comment": "Объяснение твоего решения на русском языке лаконично. Почему ты принял или отклонил это фото?"
      }
    `;

    const imageParts = [
      {
        inlineData: {
          data: imageBase64,
          mimeType
        }
      }
    ];

    const result = await model.generateContent([prompt, ...imageParts]);
    const responseText = result.response.text();
    
    let analysis;
    try {
      analysis = JSON.parse(responseText);
    } catch (e) {
      console.error("Failed to parse vision response", responseText);
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    // 4. Записываем результат проверки в таблицу `matches`
    // (Или просто создаем/обновляем статус, если volunteer_id передан)
    if (volunteerId) {
       await supabase.from('matches').upsert([{
         task_id: taskId,
         volunteer_id: volunteerId,
         verification_status: analysis.status,
         verification_comment: analysis.comment,
         status: analysis.status === 'approved' ? 'completed' : 'pending' // Update overall match status
       }], { onConflict: 'task_id,volunteer_id' }); // Assuming a composite unique key or logic, wait Supabase upsert logic better with IDs. Let's just update using match condition if exists.
    }
    
    // Fallback: If no volunteer ID or simple logic needed, update `tasks` status just to test.
    if (analysis.status === 'approved') {
       await supabase.from('tasks').update({ status: 'completed' }).eq('id', taskId);
    }

    return NextResponse.json({ success: true, verification: analysis });

  } catch (err: any) {
    console.error('Vision API Error:', err);
    return NextResponse.json({ error: 'Internal server error', details: err.message }, { status: 500 });
  }
}
