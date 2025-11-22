import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2, Edit3 } from 'lucide-react';
import { SubjectTest, Question, Subject } from '../src/types';

interface TestDetailProps {
  test: SubjectTest;
  subject: Subject;
  onBack: () => void;
  onUpdateTest: (updatedTest: SubjectTest) => void;
}

const TestDetail: React.FC<TestDetailProps> = ({ test, subject, onBack, onUpdateTest }) => {
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    text: '',
    options: ['', '', '', '', ''],
    correctAnswer: 0,
    explanation: ''
  });

  const handleAddQuestion = () => {
    if (!newQuestion.text || !newQuestion.options?.every(o => o)) {
      alert('Lütfen soru metni ve tüm seçenekleri doldurun.');
      return;
    }

    const questionToAdd: Question = {
      id: Date.now(),
      text: newQuestion.text,
      options: newQuestion.options as string[],
      correctAnswer: newQuestion.correctAnswer || 0,
      explanation: newQuestion.explanation || '',
      subjectId: subject.id,
      testId: test.id
    };

    const updatedTest = {
      ...test,
      questions: [...test.questions, questionToAdd],
      questionCount: test.questions.length + 1
    };

    onUpdateTest(updatedTest);

    // Reset form
    setNewQuestion({
      text: '',
      options: ['', '', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    });

    alert('Soru başarıyla eklendi!');
  };

  const handleDeleteQuestion = (questionId: number) => {
    if (!confirm('Bu soruyu silmek istediğinizden emin misiniz?')) return;

    const updatedTest = {
      ...test,
      questions: test.questions.filter(q => q.id !== questionId),
      questionCount: test.questions.length - 1
    };

    onUpdateTest(updatedTest);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {subject.title} - {test.title}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {test.questionCount} soru • {test.difficulty || 'Orta'} seviye
            </p>
          </div>
        </div>
      </div>

      {/* Add Question Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4">Yeni Soru Ekle</h3>
        
        <div className="space-y-4">
          {/* Question Text */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
              Soru Metni
            </label>
            <textarea
              className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none"
              rows={3}
              placeholder="Soruyu buraya yazın..."
              value={newQuestion.text}
              onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
            />
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
              Seçenekler
            </label>
            {newQuestion.options?.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2 group">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                    newQuestion.correctAnswer === idx
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </div>
                <input
                  type="text"
                  className={`flex-1 p-2.5 border rounded-lg text-sm outline-none transition-all ${
                    newQuestion.correctAnswer === idx
                      ? 'border-green-500 bg-green-50/30'
                      : 'border-gray-200 dark:border-gray-700 focus:border-blue-400'
                  }`}
                  placeholder={`Seçenek ${String.fromCharCode(65 + idx)}`}
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...(newQuestion.options as string[])];
                    newOpts[idx] = e.target.value;
                    setNewQuestion({ ...newQuestion, options: newOpts });
                  }}
                />
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={newQuestion.correctAnswer === idx}
                  onChange={() => setNewQuestion({ ...newQuestion, correctAnswer: idx })}
                  className="w-5 h-5 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            ))}
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
              Açıklama <span className="text-gray-400 font-normal">(Opsiyonel)</span>
            </label>
            <textarea
              className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none"
              rows={2}
              placeholder="Doğru cevabın nedenini açıklayın..."
              value={newQuestion.explanation}
              onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
            />
          </div>

          {/* Add Button */}
          <button
            onClick={handleAddQuestion}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Soru Ekle
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4">
          Sorular ({test.questions.length})
        </h3>

        {test.questions.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p>Henüz soru eklenmemiş</p>
          </div>
        ) : (
          <div className="space-y-4">
            {test.questions.map((question, idx) => (
              <div
                key={question.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">
                    {idx + 1}. {question.text}
                  </h4>
                  <button
                    onClick={() => handleDeleteQuestion(question.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 mb-3">
                  {question.options.map((option, optIdx) => (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2 p-2 rounded ${
                        question.correctAnswer === optIdx
                          ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                          : 'bg-gray-50 dark:bg-gray-700'
                      }`}
                    >
                      <span className="font-bold text-sm">
                        {String.fromCharCode(65 + optIdx)})
                      </span>
                      <span className="text-sm">{option}</span>
                      {question.correctAnswer === optIdx && (
                        <span className="ml-auto text-xs text-green-600 dark:text-green-400 font-medium">
                          ✓ Doğru
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {question.explanation && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                    <p className="text-xs font-bold text-blue-900 dark:text-blue-300 mb-1">
                      AÇIKLAMA:
                    </p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      {question.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestDetail;
