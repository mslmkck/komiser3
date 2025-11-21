
import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PracticeExam, Question } from '../types';

interface PracticeExamDetailProps {
  exam: PracticeExam;
  onBack: () => void;
  onUpdateExam: (updatedExam: PracticeExam) => void;
}

const PracticeExamDetail: React.FC<PracticeExamDetailProps> = ({ exam, onBack, onUpdateExam }) => {
  const [examTitle, setExamTitle] = useState(exam.title);
  const [duration, setDuration] = useState(exam.duration);
  const [questions, setQuestions] = useState<Question[]>(exam.questions || []);
  
  // New Question State
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    text: '',
    options: ['', '', '', '', ''],
    correctAnswer: 0,
    explanation: ''
  });

  const handleAddQuestion = () => {
    if (!newQuestion.text || !newQuestion.options?.every(o => o) || !newQuestion.explanation) {
      alert('Lütfen tüm alanları doldurun.');
      return;
    }

    const questionToAdd: Question = {
      id: Date.now(),
      text: newQuestion.text,
      options: newQuestion.options as string[],
      correctAnswer: newQuestion.correctAnswer || 0,
      explanation: newQuestion.explanation
    };

    setQuestions(prev => [...prev, questionToAdd]);
    setNewQuestion({
      text: '',
      options: ['', '', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    });
  };

  const handleDeleteQuestion = (id: number) => {
    if(window.confirm('Bu soruyu sınavdan çıkarmak istediğinize emin misiniz?')) {
       setQuestions(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleSaveExam = () => {
     const updatedExam: PracticeExam = {
        ...exam,
        title: examTitle,
        duration: duration,
        questions: questions,
        questionCount: questions.length
     };
     onUpdateExam(updatedExam);
  };

  return (
    <div className="max-w-5xl mx-auto pb-10 animate-fadeIn">
       {/* Header */}
       <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="flex items-center text-gray-500 hover:text-gray-900 dark:text-gray-100 font-medium">
             <ArrowLeft className="w-5 h-5 mr-2" /> Listeye Dön
          </button>
          <div className="flex gap-3">
             <button 
               onClick={onBack} 
               className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-lg text-sm font-bold"
             >
               İptal
             </button>
             <button 
               onClick={handleSaveExam}
               className="px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 flex items-center shadow-sm"
             >
               <Save className="w-4 h-4 mr-2" /> Değişiklikleri Kaydet
             </button>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Exam Settings & Add Question */}
          <div className="space-y-6">
             {/* General Settings */}
             <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Sınav Ayarları</h3>
                <div className="space-y-4">
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sınav Başlığı</label>
                      <input 
                        type="text" 
                        className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                        value={examTitle}
                        onChange={e => setExamTitle(e.target.value)}
                      />
                   </div>
                   <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Süre (Dakika)</label>
                      <input 
                        type="number" 
                        className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                        value={duration}
                        onChange={e => setDuration(parseInt(e.target.value))}
                      />
                   </div>
                   <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Toplam {questions.length} Soru
                   </div>
                </div>
             </div>

             {/* Add Question Form */}
             <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-purple-200 shadow-sm">
                <div className="flex items-center mb-4">
                   <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
                      <Plus className="w-5 h-5 text-purple-600" />
                   </div>
                   <h3 className="font-bold text-gray-800 dark:text-gray-200">Manuel Soru Ekle</h3>
                </div>
                
                <div className="space-y-3">
                   <textarea 
                      className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:border-purple-400 outline-none"
                      placeholder="Soru metni..."
                      rows={3}
                      value={newQuestion.text}
                      onChange={e => setNewQuestion({...newQuestion, text: e.target.value})}
                   />
                   
                   {newQuestion.options?.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                         <span className="text-xs font-bold text-gray-400 w-4">{String.fromCharCode(65+idx)}</span>
                         <input 
                           type="text"
                           className="flex-1 p-2 border border-gray-200 dark:border-gray-700 rounded text-sm focus:border-purple-400 outline-none"
                           placeholder={`Seçenek ${String.fromCharCode(65+idx)}`}
                           value={opt}
                           onChange={e => {
                              const newOpts = [...(newQuestion.options as string[])];
                              newOpts[idx] = e.target.value;
                              setNewQuestion({...newQuestion, options: newOpts});
                           }}
                         />
                         <input 
                           type="radio"
                           name="correct"
                           checked={newQuestion.correctAnswer === idx}
                           onChange={() => setNewQuestion({...newQuestion, correctAnswer: idx})}
                         />
                      </div>
                   ))}

                   <textarea 
                      className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:border-purple-400 outline-none mt-2"
                      placeholder="Cevap açıklaması..."
                      rows={2}
                      value={newQuestion.explanation}
                      onChange={e => setNewQuestion({...newQuestion, explanation: e.target.value})}
                   />

                   <button 
                     onClick={handleAddQuestion}
                     className="w-full py-2 bg-purple-600 text-white rounded-lg font-bold text-sm hover:bg-purple-700 transition-colors"
                   >
                     Soru Ekle
                   </button>
                </div>
             </div>
          </div>

          {/* Question List */}
          <div className="lg:col-span-2 space-y-4">
             <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Mevcut Sorular</h3>
             {questions.length === 0 ? (
                <div className="bg-gray-50 dark:bg-gray-700 border border-dashed border-gray-300 rounded-xl p-10 text-center text-gray-400">
                   <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                   <p>Bu sınavda henüz soru yok.</p>
                </div>
             ) : (
                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                   {questions.map((q, idx) => (
                      <div key={q.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative group">
                         <div className="flex items-start gap-3 mb-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 dark:text-gray-400 rounded text-xs font-bold flex items-center justify-center mt-0.5">
                               {idx + 1}
                            </span>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-relaxed pr-8">{q.text}</p>
                         </div>
                         <div className="ml-9">
                            <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-green-50 border border-green-100 text-xs text-green-700 mb-2">
                              <CheckCircle2 className="w-3 h-3 mr-1.5" />
                              Doğru: {String.fromCharCode(65 + q.correctAnswer)}
                            </div>
                            <p className="text-xs text-gray-500 italic border-t border-gray-50 pt-2 mt-1">
                               {q.explanation}
                            </p>
                         </div>
                         
                         <button 
                           onClick={() => handleDeleteQuestion(q.id)}
                           className="absolute top-3 right-3 p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                           title="Soruyu Sil"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                   ))}
                </div>
             )}
          </div>

       </div>
    </div>
  );
};

export default PracticeExamDetail;

