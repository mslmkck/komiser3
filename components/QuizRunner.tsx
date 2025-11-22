
import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, X, AlertCircle, BookOpenCheck, Timer, Clock, Flag, Send, AlertTriangle } from 'lucide-react';
import { Question, Subject } from '../types';

interface QuizRunnerProps {
  subject: Subject;
  onClose: () => void;
  durationMinutes?: number;
  testId?: number;
  onReportQuestion?: (questionId: number, questionText: string, reason: string) => void;
  onQuizComplete?: (result: {
    subjectId: string;
    testId?: number;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    scorePercentage: number;
    durationMinutes: number;
  }) => void;
}

const QuizRunner: React.FC<QuizRunnerProps> = ({ subject, onClose, durationMinutes, testId, onReportQuestion, onQuizComplete }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  
  // Report State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  
  // Subject Analysis State
  const [subjectScores, setSubjectScores] = useState<Record<string, { correct: number, total: number }>>({});

  // Timer State
  const [timeLeft, setTimeLeft] = useState<number | null>(durationMinutes ? durationMinutes * 60 : null);

  useEffect(() => {
    setLoading(true);
    if (subject.questions && subject.questions.length > 0) {
      setQuestions(subject.questions);
    }
    setLoading(false);
  }, [subject]);

  // Timer Effect
  useEffect(() => {
    if (timeLeft === null || completed) return;

    if (timeLeft <= 0) {
      setCompleted(true);
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, completed]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (index: number) => {
    if (isAnswerChecked) return;
    setSelectedOption(index);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setIsAnswerChecked(true);
    
    const currentQ = questions[currentIndex];
    const isCorrect = selectedOption === currentQ.correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    // Update subject analysis
    // If question has subjectId, use it, otherwise use current subject's title
    const subjectKey = currentQ.subjectId || subject.title;
    setSubjectScores(prev => ({
      ...prev,
      [subjectKey]: {
        correct: (prev[subjectKey]?.correct || 0) + (isCorrect ? 1 : 0),
        total: (prev[subjectKey]?.total || 0) + 1
      }
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
    } else {
      setCompleted(true);
    }
  };

  const handleReportSubmit = () => {
    if (onReportQuestion && reportReason) {
      const q = questions[currentIndex];
      onReportQuestion(q.id, q.text, reportReason);
      setIsReportModalOpen(false);
      setReportReason('');
      alert('Bildiriminiz alındı. Teşekkürler.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400 font-medium">Sınav Hazırlanıyor...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
         <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
         <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300">Soru Bulunamadı</h3>
         <p className="text-gray-500 mt-2">Bu ders veya sınav için yeterli soru yok.</p>
         <button onClick={onClose} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Geri Dön</button>
      </div>
    );
  }

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    
    // Analyze weak subjects (less than 50% success)
    const weakSubjects = Object.entries(subjectScores)
      .filter(([_, stats]) => {
        const s = stats as { correct: number; total: number };
        return (s.correct / s.total) < 0.5;
      })
      .map(([title]) => title);

    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 max-w-3xl mx-auto mt-10 animate-fadeIn">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpenCheck className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {timeLeft === 0 ? "Süre Doldu!" : "Sınav Tamamlandı!"}
          </h2>
          <p className="text-gray-500 mb-8">Sonuçlarınız aşağıdadır.</p>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-500">Toplam Soru</p>
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{questions.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <p className="text-sm text-green-600">Doğru</p>
            <p className="text-xl font-bold text-green-700">{score}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg text-center">
            <p className="text-sm text-red-600">Yanlış / Boş</p>
            <p className="text-xl font-bold text-red-700">{questions.length - score}</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div 
              className={`h-4 rounded-full transition-all duration-1000 ${percentage >= 70 ? 'bg-green-500' : percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <p className="font-bold text-gray-700 dark:text-gray-300 text-center">Başarı Oranı: %{percentage}</p>
        </div>

        {/* Weak Subject Analysis */}
        {weakSubjects.length > 0 && (
          <div className="mb-8 bg-orange-50 border border-orange-100 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
               <AlertTriangle className="w-5 h-5 text-orange-500" />
               <h3 className="font-bold text-orange-800">Gelişim Alanları</h3>
            </div>
            <p className="text-sm text-orange-700 mb-3">Aşağıdaki konularda performansınız %50'nin altında. Bu konulara tekrar çalışmanızı öneririz:</p>
            <div className="flex flex-wrap gap-2">
              {weakSubjects.map(sub => (
                <span key={sub} className="bg-white dark:bg-gray-800 border border-orange-200 text-orange-600 px-3 py-1 rounded-lg text-xs font-bold">
                  {sub}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="text-center">
          <button 
            onClick={() => {
              // Quiz sonucunu kaydet
              if (onQuizComplete) {
                const totalQuestions = questions.length;
                const correctAnswers = score;
                const wrongAnswers = totalQuestions - correctAnswers;
                const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);
                const actualDuration = durationMinutes ? Math.round((durationMinutes * 60 - (timeLeft || 0)) / 60) : 0;
                
                onQuizComplete({
                  subjectId: subject.id,
                  testId: testId,
                  totalQuestions,
                  correctAnswers,
                  wrongAnswers,
                  scorePercentage,
                  durationMinutes: actualDuration
                });
              }
              onClose();
            }}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Ana Ekrana Dön
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{subject.title}</h2>
          <p className="text-sm text-gray-500">Soru {currentIndex + 1} / {questions.length}</p>
        </div>
        <div className="flex items-center gap-4">
          {timeLeft !== null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-bold ${timeLeft < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-blue-50 text-blue-600'}`}>
                <Clock className="w-5 h-5" />
                {formatTime(timeLeft)}
            </div>
          )}
          <div className="hidden sm:block text-right">
            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 dark:text-gray-300 rounded-full text-xs font-bold">
              {durationMinutes ? 'Deneme Modu' : 'Test Modu'}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden relative">
        {/* Report Button */}
        <button 
          onClick={() => setIsReportModalOpen(true)}
          className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 transition-colors z-10"
          title="Hatalı Soru Bildir"
        >
          <Flag className="w-4 h-4" />
        </button>

        <div className="p-6 md:p-8">
          <p className="text-lg md:text-xl font-medium text-gray-800 dark:text-gray-200 leading-relaxed mb-8 pr-6">
            {currentQuestion.text}
          </p>

          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctAnswer;
              
              let buttonStyle = "border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:bg-blue-50";
              let icon = null;

              if (isAnswerChecked) {
                if (isCorrect) {
                  buttonStyle = "border-green-500 bg-green-50 text-green-800";
                  icon = <Check className="w-5 h-5 text-green-600" />;
                } else if (isSelected) {
                  buttonStyle = "border-red-500 bg-red-50 text-red-800";
                  icon = <X className="w-5 h-5 text-red-600" />;
                } else {
                  buttonStyle = "border-gray-200 dark:border-gray-700 opacity-50";
                }
              } else if (isSelected) {
                buttonStyle = "border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  disabled={isAnswerChecked}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-between group ${buttonStyle}`}
                >
                  <div className="flex items-center">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-4 ${isSelected || (isAnswerChecked && isCorrect) ? 'bg-white dark:bg-gray-800 shadow-sm' : 'bg-gray-100 text-gray-500'}`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </div>
                  {icon}
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation Area */}
        {isAnswerChecked && (
          <div className="bg-blue-50 p-6 border-t border-blue-100 animate-fadeIn">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-blue-900 mb-1">Cevap Açıklaması</h4>
                <p className="text-blue-800 text-sm leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-100 dark:border-gray-700 flex justify-end">
          {!isAnswerChecked ? (
            <button
              onClick={handleCheckAnswer}
              disabled={selectedOption === null}
              className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
                selectedOption === null 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Cevabı Kontrol Et
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              {currentIndex === questions.length - 1 ? 'Bitir' : 'Sonraki Soru'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
           <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-xl animate-fadeIn">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg mb-4 flex items-center">
                 <Flag className="w-5 h-5 mr-2 text-red-500" /> Hata Bildir
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Bu soruda bir hata olduğunu düşünüyorsanız, lütfen sebebini kısaca açıklayın. Geri bildiriminiz incelenecektir.
              </p>
              <textarea 
                className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg mb-4 text-sm focus:border-blue-500 outline-none"
                rows={4}
                placeholder="Hata nedeni..."
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
              />
              <div className="flex justify-end gap-3">
                 <button 
                   onClick={() => setIsReportModalOpen(false)}
                   className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg text-sm font-medium"
                 >
                   İptal
                 </button>
                 <button 
                   onClick={handleReportSubmit}
                   disabled={!reportReason}
                   className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                 >
                   <Send className="w-3 h-3 mr-2" /> Gönder
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default QuizRunner;

