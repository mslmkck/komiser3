
import React, { useState } from 'react';
import { Play, Clock, AlertCircle, CheckCircle2, Trash2, Plus, Timer, BarChart3, Edit3 } from 'lucide-react';
import { PracticeExam, UserRole } from '../types';

interface PracticeExamListProps {
  exams: PracticeExam[];
  userRole: UserRole;
  onStartExam: (exam: PracticeExam) => void;
  onAddExam: (title: string, difficulty: 'Kolay' | 'Orta' | 'Zor') => void;
  onDeleteExam: (id: number) => void;
  onEditExam?: (exam: PracticeExam) => void;
}

const PracticeExamList: React.FC<PracticeExamListProps> = ({ exams, userRole, onStartExam, onAddExam, onDeleteExam, onEditExam }) => {
  const isAdmin = userRole === 'admin';
  const [isAdding, setIsAdding] = useState(false);
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamDifficulty, setNewExamDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Orta');

  const handleCreate = () => {
    if (!newExamTitle) return;
    onAddExam(newExamTitle, newExamDifficulty);
    setNewExamTitle('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-8 md:pb-0">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Deneme Sınavları</h2>
          <p className="text-gray-500 mt-1">Gerçek sınav provası için hazırlanmış genel denemeler.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
          >
            {isAdding ? 'İptal' : <><Plus className="w-4 h-4 mr-2" /> Yeni Deneme Oluştur</>}
          </button>
        )}
      </div>

      {isAdding && isAdmin && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-purple-200 shadow-sm mb-6">
          <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Otomatik Deneme Sınavı Oluştur</h3>
          <p className="text-sm text-gray-500 mb-4">
            Sistem, mevcut derslerin soru havuzlarından rastgele 100 soru seçerek 120 dakikalık bir deneme sınavı oluşturacaktır.
          </p>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sınav Adı</label>
              <input 
                type="text" 
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-purple-500"
                placeholder="Örn: Türkiye Geneli Deneme 4"
                value={newExamTitle}
                onChange={e => setNewExamTitle(e.target.value)}
              />
            </div>
            <div className="w-48">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Zorluk Seviyesi</label>
              <select 
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-purple-500 bg-white dark:bg-gray-800"
                value={newExamDifficulty}
                onChange={e => setNewExamDifficulty(e.target.value as any)}
              >
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </div>
            <button 
              onClick={handleCreate}
              className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700"
            >
              Oluştur
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 pb-8 md:pb-0">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white dark:bg-gray-800 rounded-xl md:rounded-2xl border border-gray-200 dark:border-gray-700 p-4 md:p-6 hover:shadow-lg transition-all duration-300 group relative overflow-hidden">
            {/* Decorational Background Element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                 <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${exam.isSolved ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                       {exam.isSolved ? <CheckCircle2 className="w-6 h-6" /> : <Timer className="w-6 h-6" />}
                    </div>
                    <div>
                       <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{exam.title}</h3>
                       <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                         exam.difficulty === 'Zor' ? 'bg-red-50 text-red-700 border-red-100' : 
                         exam.difficulty === 'Orta' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' : 
                         'bg-green-50 text-green-700 border-green-100'
                       }`}>
                         {exam.difficulty} Seviye
                       </span>
                    </div>
                 </div>
                 {isAdmin && (
                   <div className="flex gap-1 z-20">
                      <button 
                        onClick={() => onEditExam && onEditExam(exam)}
                        className="p-2 text-gray-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Sınavı Düzenle"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => onDeleteExam(exam.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sınavı Sil"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                   </div>
                 )}
              </div>

              <p className="text-sm text-gray-500 mb-6 line-clamp-2">{exam.description}</p>

              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg mb-6">
                 <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-gray-400" />
                    <span>{exam.questions?.length || 0} Soru</span>
                 </div>
                 <div className="w-px h-4 bg-gray-300"></div>
                 <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{exam.duration} Dakika</span>
                 </div>
              </div>

              {exam.isSolved ? (
                <div className="flex gap-3">
                  <div className="flex-1 bg-green-50 border border-green-100 rounded-lg p-3 text-center">
                     <span className="text-xs text-green-600 font-bold uppercase block">Başarı Puanı</span>
                     <span className="text-xl font-bold text-green-700">%{exam.lastScore}</span>
                  </div>
                  <button 
                    onClick={() => onStartExam(exam)}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-bold rounded-lg hover:bg-gray-50 dark:bg-gray-700 transition-colors text-sm"
                  >
                    Tekrar Çöz
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => onStartExam(exam)}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group-hover:translate-y-[-2px]"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Sınavı Başlat
                </button>
              )}
            </div>
          </div>
        ))}

        {exams.length === 0 && (
           <div className="col-span-full text-center py-12 bg-gray-50 dark:bg-gray-700 rounded-2xl border border-dashed border-gray-300">
              <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-gray-500 font-medium">Henüz deneme sınavı eklenmemiş.</h3>
              {isAdmin && <p className="text-sm text-gray-400 mt-1">Yukarıdaki butonu kullanarak yeni sınav oluşturabilirsiniz.</p>}
           </div>
        )}
      </div>
    </div>
  );
};

export default PracticeExamList;

