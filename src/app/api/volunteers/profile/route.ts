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
    const body = await req.json();
    const { id, name, bio, hard_skills, soft_skills } = body;

    if (!name) {
      return NextResponse.json({ error: 'Имя обязательно' }, { status: 400 });
    }

    let embedding = null;
    try {
      const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
      const textToEmbed = `${name}\n${bio}\nHard Skills: ${(hard_skills || []).join(', ')}\nSoft Skills: ${(soft_skills || []).join(', ')}`;
      const embedResult = await embeddingModel.embedContent(textToEmbed);
      embedding = embedResult.embedding.values;
    } catch (embedError) {
      console.error('Failed to generate volunteer embedding:', embedError);
    }

    const volunteerData = {
      ...(id ? { id } : {}), // Update if ID exists
      name,
      bio,
      hard_skills: hard_skills || [],
      soft_skills: soft_skills || [],
      embedding
    };

    let result;
    if (id) {
       result = await supabase.from('volunteers').update(volunteerData).eq('id', id).select();
    } else {
       result = await supabase.from('volunteers').insert([volunteerData]).select();
    }

    if (result.error) {
       console.error('Supabase error:', result.error);
       return NextResponse.json({ error: 'DB Error', details: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, volunteer: result.data[0] });

  } catch (err: any) {
    console.error('API Error:', err);
    return NextResponse.json({ error: 'Internal Error', details: err.message }, { status: 500 });
  }
}
