import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const dynamic = 'force-dynamic';

// Инициализация Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://empty.supabase.co';
// Для записи нужен Service Role Key для обхода возможных RLS политик на клиенте
// Либо Anon Key, если RLS разрешает anon insert
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'empty';
const supabase = createClient(supabaseUrl, supabaseKey);

// Инициализация Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, curator_id } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Пожалуйста, введите описание задачи' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY не установлен в .env.local' }, { status: 500 });
    }

    // Выбираем самую быструю и дешёвую модель из рекомендованных
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      // Настраиваем строгий вывод JSON
      generationConfig: { 
        responseMimeType: 'application/json' 
      }
    });

    // Промпт для ИИ
    const prompt = `
      You are an AI assistant that extracts structured information from an unstructured task description provided by a "Curator".
      Extract the following fields from the text and return them in a strict JSON format matching this schema:
      {
        "title": "A short, clear title for the task (string).",
        "description": "A detailed, professional description of what needs to be done based on the raw text (string).",
        "date": "A specific date, timeframe, or deadline mentioned, otherwise null (string | null).",
        "location": "Where the task is happening, or 'Remote', otherwise null (string | null).",
        "hard_skills": ["List of hard skills required (e.g., 'Python', 'Video Editing') (array of strings)"],
        "soft_skills": ["List of soft skills required (e.g., 'Communication') (array of strings)"]
      }

      The raw text is below:
      ${text}
    `;

    // Вызываем Gemini
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    let taskData;
    try {
      taskData = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse Gemini response:', responseText);
      return NextResponse.json({ error: 'Не удалось распарсить ответ от ИИ' }, { status: 500 });
    }

    if (!supabaseUrl || !supabaseKey) {
      // Если ключей Supabase нет, отдаем хотя бы данные для теста на фронте 
      console.warn("Supabase keys are missing. Returning parsed data without saving.");
      return NextResponse.json({ 
        success: true, 
        task: taskData, 
        error: 'Запись в БД пропущена (не установлены ключи Supabase, но ИИ отработал)' 
      });
    }

    // Генерируем вектор (Embeddings) для семантического поиска
    let embedding = null;
    try {
      const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
      const textToEmbed = `${taskData.title}\n${taskData.description}\nSkills: ${(taskData.hard_skills || []).join(', ')} ${(taskData.soft_skills || []).join(', ')}`;
      const embedResult = await embeddingModel.embedContent(textToEmbed);
      embedding = embedResult.embedding.values;
    } catch (embedError) {
      console.error('Failed to generate embedding:', embedError);
    }

    // Удовлетворяем строгому constraint'у старой базы на event_date (если он есть)
    const taskRow = { 
       ...taskData, 
       event_date: new Date().toISOString(), 
       embedding, 
       curator_id 
    };

    // Сохраняем в Supabase в таблицу `tasks`
    const { data, error } = await supabase
      .from('tasks')
      .insert([taskRow])
      .select();

    if (error) {
       console.error('Supabase error:', error);
       return NextResponse.json({ error: 'Ошибка при сохранении в базу данных Supabase', details: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, task: data[0] });

  } catch (err: any) {
    console.error('API Error:', err);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера', details: err.message }, { status: 500 });
  }
}
