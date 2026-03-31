"use client";

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, UploadCloud, CheckCircle2, XCircle, BrainCircuit } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function VerifyTaskPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{ status: 'approved' | 'rejected', comment: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedInfo = e.target.files[0];
      setFile(selectedInfo);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedInfo);
    }
  };

  const handleVerify = async () => {
    if (!preview) return;
    setAnalyzing(true);
    setResult(null);

    // Извлекаем base64 строку без data:image/...;base64,
    const base64Data = preview.split(',')[1];
    const mimeType = file?.type || 'image/jpeg';
    const volunteerId = localStorage.getItem('volunteer_id');

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          volunteerId, // Можем отправить null для тестов
          imageBase64: base64Data,
          mimeType
        })
      });
      const data = await res.json();
      if (data.verification) {
        setResult(data.verification);
      }
    } catch (e) {
      console.error(e);
      setResult({ status: 'rejected', comment: 'Ошибка API.' });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-8">
        
        {/* Шапка с логотипом и кнопкой назад */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Logo" width={36} height={36} className="rounded-xl" />
            <span className="text-sm font-semibold text-white">Sun Proactive</span>
          </div>
          <Link 
            href={`/volunteer/tasks/${taskId}`} 
            className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-600 px-4 py-2 rounded-full transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад к задаче
          </Link>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <BrainCircuit className="text-green-500 w-6 h-6" />
            AI-Верификация (Computer Vision)
          </h1>
          <p className="text-neutral-400 text-sm mb-8">
            Загрузите фото-доказательство выполненной работы. Наш сервис проанализирует изображение
            относительно ТЗ задачи и автоматически подтвердит или отклонит его.
          </p>

          {!result && (
            <div className="space-y-6">
              <label className={`block w-full border-2 border-dashed ${preview ? 'border-orange-500 bg-orange-500/5' : 'border-neutral-700 bg-neutral-950 hover:bg-neutral-900'} rounded-2xl p-8 cursor-pointer transition-colors text-center`}>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                
                {preview ? (
                  <div className="space-y-4 flex flex-col items-center">
                    <img src={preview} alt="Preview" className="max-h-64 rounded-xl shadow-lg border border-neutral-800" />
                    <span className="text-sm text-neutral-400 block mt-2">Нажмите, чтобы заменить фото</span>
                  </div>
                ) : (
                  <div className="space-y-2 flex flex-col items-center py-12">
                     <UploadCloud className="w-12 h-12 text-neutral-500 mb-2" />
                     <p className="font-medium text-white">Кликните чтобы выбрать фото</p>
                     <p className="text-xs text-neutral-500">JPG, PNG до 10MB</p>
                  </div>
                )}
              </label>

              <button
                onClick={handleVerify}
                disabled={!preview || analyzing}
                className="w-full py-4 bg-green-500 hover:bg-green-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-xl font-medium transition-colors shadow-[0_0_20px_rgba(34,197,94,0.3)] disabled:shadow-none flex items-center justify-center"
              >
                {analyzing ? (
                   <span className="flex items-center gap-2">
                     Анализ изображения... <BrainCircuit className="w-5 h-5 animate-pulse" />
                   </span>
                ) : (
                   'Отправить на верификацию'
                )}
              </button>
            </div>
          )}

          {result && (
            <div className={`mt-6 p-6 rounded-2xl border ${result.status === 'approved' ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
               <div className="flex items-start gap-4">
                 {result.status === 'approved' ? (
                   <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0 mt-1" />
                 ) : (
                   <XCircle className="w-8 h-8 text-red-500 shrink-0 mt-1" />
                 )}
                 <div>
                   <h3 className={`text-xl font-bold mb-1 ${result.status === 'approved' ? 'text-green-500' : 'text-red-500'}`}>
                     {result.status === 'approved' ? 'Выполнение подтверждено!' : 'Отклонено'}
                   </h3>
                   <div className="text-sm text-neutral-300 mt-3 p-4 bg-neutral-950 rounded-xl border border-neutral-800/50">
                     <p className="text-xs text-neutral-500 uppercase tracking-widest mb-2 font-bold flex items-center gap-1">
                       <BrainCircuit className="w-3 h-3" /> Вердикт AI (Trust UI)
                     </p>
                     {result.comment}
                   </div>
                   
                   <div className="mt-6 flex gap-3">
                     <button
                       onClick={() => setResult(null)}
                       className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-white transition-colors"
                     >
                       Попробовать снова
                     </button>
                     <Link href="/volunteer">
                       <button className="px-4 py-2 bg-neutral-200 hover:bg-white text-neutral-900 rounded-lg text-sm font-medium transition-colors">
                         Вернуться в кабиент
                       </button>
                     </Link>
                   </div>
                 </div>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
