
import React, { useState } from 'react';
import { Play, BookOpen, Gavel, Flag, Globe, Scale, Users, FileText, ArrowLeft, CheckCircle2, Plus, Trash2, Edit } from 'lucide-react';
import { Subject, SubjectTest, UserRole } from '../src/types';

interface TestSelectionProps {
  subjects: Subject[];
  onSelectTest: (subject: Subject, test: SubjectTest) => void | Promise<void>;
  userRole?: UserRole;
  onAddTest?: (subjectId: string, test: Omit<SubjectTest, 'id'>) => void;
  onDeleteTest?: (subjectId: string, testId: number) => void;
  onEditTest?: (subject: Subject, test: SubjectTest) => void;
}

const TestSelection: React.FC<TestSelectionProps> = ({
  subjects,
  onSelectTest,
  userRole = 'student',
  onAddTest,
  onDeleteTest,
  onEditTest
}) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showAddTest, setShowAddTest] = useState(false);
  const [newTestTitle, setNewTestTitle] = useState('');

  // Icon mapping helper
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'scale': return Scale;
      case 'building': return Gavel;
      case 'flag': return Flag;
      case 'globe': return Globe;
      case 'gavel': return Gavel;
      case 'scroll': return FileText;
      case 'users': return Users;
      case 'book': return BookOpen;
      default: return BookOpen;
    }
  };

  const handleAddTest = () => {
    if (!selectedSubject || !newTestTitle.trim() || !onAddTest) return;

    const newTest: Omit<SubjectTest, 'id'> = {
      title: newTestTitle,
      description: `${selectedSubject.title} - ${newTestTitle}`,
      questionCount: 0,
      questions: [],
      difficulty: 'Orta'
    };

    onAddTest(selectedSubject.id, newTest);
    setNewTestTitle('');
    setShowAddTest(false);
  };

  // Ders seçimi görünümü
  if (!selectedSubject) {
    return (
      <div className="space-y-6 md:space-y-8 pb-8 md:pb-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Testlerim</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Test çözmek istediğiniz dersi seçin</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-8 md:pb-0">
          {subjects.map((subject) => {
            const Icon = getIcon(subject.icon);
            const testCount = subject.tests?.length || 0;
            const totalQuestions = subject.tests?.reduce((sum, test) => sum + test.questionCount, 0) || 0;

            // Debug log
            if (subject.id === '1') {
              console.log('🔍 Anayasa Hukuku tests:', subject.tests);
              console.log('🔍 Test count:', testCount);
            }

            return (
              <button
                key={subject.id}
                onClick={() => setSelectedSubject(subject)}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all duration-300 group text-left"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-colors"
                  style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                >
                  <Icon className="w-8 h-8" />
                </div>

                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg mb-2">{subject.title}</h3>
                <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
                  <p>{testCount} Test</p>
                  <p>{totalQuestions} Soru</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Test listesi görünümü
  const Icon = getIcon(selectedSubject.icon);
  const tests = selectedSubject.tests || [];

  return (
    <div className="space-y-6 md:space-y-8 pb-8 md:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedSubject(null)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${selectedSubject.color}20`, color: selectedSubject.color }}
            >
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedSubject.title}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{tests.length} test mevcut</p>
            </div>
          </div>
        </div>

        {userRole === 'admin' && (
          <button
            onClick={() => setShowAddTest(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Yeni Test Ekle
          </button>
        )}
      </div>

      {/* Add Test Form */}
      {showAddTest && userRole === 'admin' && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
          <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-4">Yeni Test Ekle</h3>
          <div className="flex gap-3">
            <input
              type="text"
              value={newTestTitle}
              onChange={(e) => setNewTestTitle(e.target.value)}
              placeholder="Test adı (örn: Test 1, Test 2)"
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            />
            <button
              onClick={handleAddTest}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Ekle
            </button>
            <button
              onClick={() => {
                setShowAddTest(false);
                setNewTestTitle('');
              }}
              className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Test List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.map((test) => (
          <div
            key={test.id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-1">{test.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{test.questionCount} Soru</p>
                </div>
                {test.isSolved && (
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                )}
              </div>

              {test.lastScore !== undefined && (
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Son Puan</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{test.lastScore}</p>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => onSelectTest(selectedSubject, test)}
                  disabled={test.questionCount === 0 && userRole !== 'admin'}
                  className={`flex-1 py-2.5 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all ${test.questionCount > 0 || userRole === 'admin'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                >
                  {test.questionCount > 0 || userRole === 'admin' ? (
                    <>
                      <Play className="w-4 h-4" />
                      Teste Başla
                    </>
                  ) : (
                    'Soru Yok'
                  )}
                </button>

                {userRole === 'admin' && (
                  <>
                    {onEditTest && (
                      <button
                        onClick={() => onEditTest(selectedSubject, test)}
                        className="px-3 py-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                        title="Soru Ekle/Düzenle"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    )}
                    {onDeleteTest && (
                      <button
                        onClick={() => onDeleteTest(selectedSubject.id, test.id)}
                        className="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {tests.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400 dark:text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Henüz test eklenmemiş</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestSelection;

