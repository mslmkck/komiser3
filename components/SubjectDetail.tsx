import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, BookOpen, Shield, Save, Plus, Trash2, CheckCircle2, Sparkles, Lightbulb, Edit3, Star, AlertCircle, Menu, ChevronRight, ChevronDown } from 'lucide-react';
import { Subject, Question, UserRole, Topic } from '../src/types';

interface SubjectDetailProps {
  subject: Subject;
  userRole: UserRole;
  onStartQuiz: () => void;
  onBack: () => void;
  onUpdateSubject: (updatedSubject: Subject) => void;
  onTopicComplete?: (topicId: string, subjectId: string) => void;
}

const SubjectDetail: React.FC<SubjectDetailProps> = ({ subject, userRole, onStartQuiz, onBack, onUpdateSubject, onTopicComplete }) => {
  const isAdminMode = userRole === 'admin';
  const [activeTab, setActiveTab] = useState<'topics' | 'questions'>('topics');
  const [questionsLoading, setQuestionsLoading] = useState(false);

  // Topics State
  const initialTopics = subject.topics && subject.topics.length > 0
    ? subject.topics
    : (subject.summary ? [{ id: 1, title: 'Genel Özet', content: subject.summary }] : []);

  const [topics, setTopics] = useState<Topic[]>(initialTopics);
  const [selectedTopicId, setSelectedTopicId] = useState<number>(initialTopics.length > 0 ? initialTopics[0].id : 0);

  // Admin Topic Form State
  const [editingTopic, setEditingTopic] = useState<Partial<Topic>>({ title: '', content: '' });
  const [isAddingTopic, setIsAddingTopic] = useState(false);

  // Question Form State
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    text: '',
    options: ['', '', '', '', ''],
    correctAnswer: 0,
    explanation: '',
    testId: undefined // Hangi teste ait olacak
  });
  const [selectedTestId, setSelectedTestId] = useState<number | undefined>(undefined);

  // Local Questions State (to avoid triggering global update/save on load)
  const [localQuestions, setLocalQuestions] = useState<Question[]>(subject.questions || []);

  // Sync local questions if prop updates (e.g. from parent)
  useEffect(() => {
    if (subject.questions) {
      setLocalQuestions(subject.questions);
    }
  }, [subject.questions]);

  // Öğrenci için soruları yükle
  useEffect(() => {
    const loadQuestions = async () => {
      // Eğer zaten sorular varsa veya admin ise yükleme yapma
      if (userRole === 'student' && (!localQuestions || localQuestions.length === 0) && subject.questionCount > 0) {
        console.log('🔄 Loading questions for student...');
        setQuestionsLoading(true);
        const { supabase } = await import('../src/lib/supabase');
        const { data } = await supabase
          .from('questions')
          .select('*')
          .eq('subject_id', subject.id)
          .order('id');

        if (data && data.length > 0) {
          const loadedQuestions = data.map((q: any) => {
            // Options JSON string olarak saklanıyor, parse et
            let options = [];
            try {
              options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
            } catch (e) {
              console.error('Error parsing options:', e);
              options = [];
            }

            return {
              id: parseInt(q.id),
              text: q.text,
              options: options,
              correctAnswer: q.correct_answer,
              explanation: q.explanation || ''
            };
          });

          // Sadece local state'i güncelle, veritabanına yazmaya çalışma!
          setLocalQuestions(loadedQuestions);
          console.log('✅ Questions loaded locally:', loadedQuestions.length);
        }
        setQuestionsLoading(false);
      }
    };

    loadQuestions();
  }, [subject.id, userRole, subject.questionCount]);

  useEffect(() => {
    // Sync local topics state if prop updates (optional, but good for external updates)
    if (subject.topics) {
      setTopics(subject.topics);
      if (selectedTopicId === 0 && subject.topics.length > 0) {
        setSelectedTopicId(subject.topics[0].id);
      }
    }
  }, [subject.topics]);

  const handleSaveTopic = () => {
    if (!editingTopic.title || !editingTopic.content) return alert('Başlık ve içerik gereklidir.');

    let updatedTopics = [...topics];

    if (editingTopic.id) {
      // Update existing
      updatedTopics = updatedTopics.map(t => t.id === editingTopic.id ? { ...t, title: editingTopic.title!, content: editingTopic.content! } : t);
    } else {
      // Create new
      const newTopic: Topic = {
        id: Date.now(),
        title: editingTopic.title!,
        content: editingTopic.content!
      };
      updatedTopics.push(newTopic);
    }

    onUpdateSubject({ ...subject, topics: updatedTopics });
    setEditingTopic({ title: '', content: '' });
    setIsAddingTopic(false);
    // If it was a new topic, select it
    if (!editingTopic.id) setSelectedTopicId(updatedTopics[updatedTopics.length - 1].id);
  };

  const handleDeleteTopic = (id: number) => {
    if (!window.confirm('Bu konuyu silmek istediğinize emin misiniz?')) return;
    const updatedTopics = topics.filter(t => t.id !== id);
    onUpdateSubject({ ...subject, topics: updatedTopics });
    if (selectedTopicId === id && updatedTopics.length > 0) {
      setSelectedTopicId(updatedTopics[0].id);
    }
  };

  const handleEditTopicClick = (topic: Topic) => {
    setEditingTopic(topic);
    setIsAddingTopic(true);
  };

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
      explanation: newQuestion.explanation,
      subjectId: subject.id,
      testId: selectedTestId // Hangi teste ait
    };

    // Eğer test seçilmişse, o testin sorularına ekle
    let updatedSubject = { ...subject };

    if (selectedTestId && subject.tests) {
      updatedSubject.tests = subject.tests.map(test => {
        if (test.id === selectedTestId) {
          return {
            ...test,
            questions: [...test.questions, questionToAdd],
            questionCount: test.questions.length + 1
          };
        }
        return test;
      });
    }

    // Genel soru havuzuna da ekle
    const updatedQuestions = [...(subject.questions || []), questionToAdd];
    updatedSubject.questions = updatedQuestions;
    updatedSubject.questionCount = updatedQuestions.length;

    onUpdateSubject(updatedSubject);

    // Reset Form
    setNewQuestion({
      text: '',
      options: ['', '', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      testId: undefined
    });
    setSelectedTestId(undefined);

    alert(`Soru başarıyla ${selectedTestId ? 'teste' : 'genel havuza'} eklendi!`);
  };

  const handleDeleteQuestion = (questionId: number) => {
    const updatedQuestions = (subject.questions || []).filter(q => q.id !== questionId);
    onUpdateSubject({
      ...subject,
      questions: updatedQuestions,
      questionCount: updatedQuestions.length
    });
  };

  // Gelişmiş metin formatlayıcı
  const renderCreativeSummary = (text: string) => {
    console.log('Topic content:', text ? `${text.substring(0, 50)}...` : 'EMPTY');

    if (!text || text.trim() === '') return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
        <Sparkles className="w-12 h-12 mb-3 text-gray-300" />
        <p className="italic">Henüz içerik eklenmemiş.</p>
        <p className="text-xs mt-2">Admin panelinden içerik ekleyebilirsiniz.</p>
      </div>
    );

    return text.split('\n').map((line, index) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return <div key={index} className="h-4"></div>;

      // Maddeli liste algılama (- veya *)
      if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
        return (
          <div key={index} className="flex items-start gap-3 bg-blue-50/50 p-3 rounded-xl mb-2 transition-all hover:bg-blue-50 hover:shadow-sm border border-transparent hover:border-blue-100">
            <div className="mt-1 bg-blue-100 p-1 rounded-full">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed">{trimmedLine.replace(/^[-*]\s*/, '')}</span>
          </div>
        );
      }

      // Başlık algılama
      if (trimmedLine.startsWith('#') || (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length < 50 && trimmedLine.length > 3)) {
        return (
          <h3 key={index} className="text-xl font-bold text-gray-800 dark:text-gray-200 mt-6 mb-3 flex items-center">
            <span className="w-1 h-6 bg-blue-500 rounded-full mr-3"></span>
            {trimmedLine.replace(/^#+\s*/, '')}
          </h3>
        );
      }

      // Önemli/Dikkat kutucuğu algılama
      if (trimmedLine.toLowerCase().includes('önemli:') || trimmedLine.toLowerCase().includes('dikkat:') || trimmedLine.toLowerCase().includes('not:')) {
        const [prefix, ...rest] = trimmedLine.split(':');
        return (
          <div key={index} className="my-4 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl flex gap-3 shadow-sm">
            <Lightbulb className="w-6 h-6 text-amber-500 flex-shrink-0" />
            <div>
              <span className="font-bold text-amber-800 uppercase text-xs tracking-wider block mb-1">{prefix}</span>
              <p className="text-amber-900">{rest.join(':')}</p>
            </div>
          </div>
        );
      }

      return <p key={index} className="mb-3 text-gray-600 dark:text-gray-400 leading-7 text-lg">{line}</p>;
    });
  };

  const activeTopic = topics.find(t => t.id === selectedTopicId);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-gray-800 dark:text-gray-200 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center mr-2 group-hover:border-gray-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </div>
          <span className="font-medium">Derslere Dön</span>
        </button>

        {isAdminMode && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700 border border-purple-200">
            <Shield className="w-3 h-3 mr-1" />
            Yönetici Modu
          </span>
        )}
      </div>

      {/* Hero Section */}
      <div className="relative bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white to-gray-50/50"></div>
        <div className={`absolute top-0 right-0 w-96 h-96 rounded-full opacity-5 blur-3xl transform translate-x-1/3 -translate-y-1/3`} style={{ backgroundColor: subject.color }}></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-md bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
              <BookOpen className="w-10 h-10" style={{ color: subject.color }} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500">Ders Detayı</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">{subject.title}</h1>
              <p className="text-gray-500">{subject.description}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex flex-col items-end px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-700">
              <span className="text-xs text-gray-400 font-bold uppercase">Konu</span>
              <span className="text-xl font-bold text-gray-800 dark:text-gray-200">{topics.length}</span>
            </div>
            <div className="flex flex-col items-end px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-700">
              <span className="text-xs text-gray-400 font-bold uppercase">Soru</span>
              <span className="text-xl font-bold text-gray-800 dark:text-gray-200">{subject.questionCount || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {isAdminMode ? (
        // ADMIN INTERFACE
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden ring-1 ring-black/5">
          <div className="bg-purple-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              <h2 className="font-bold">Yönetici Düzenleme Paneli</h2>
            </div>
            <span className="text-xs bg-purple-500 px-2 py-1 rounded text-purple-100">{subject.title}</span>
          </div>

          <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
            <button
              onClick={() => setActiveTab('topics')}
              className={`px-8 py-4 font-medium text-sm border-b-2 transition-colors flex items-center ${activeTab === 'topics' ? 'border-purple-600 text-purple-700 bg-white dark:bg-gray-800' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-100'}`}
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Konu Yönetimi
            </button>
            <button
              onClick={() => setActiveTab('questions')}
              className={`px-8 py-4 font-medium text-sm border-b-2 transition-colors flex items-center ${activeTab === 'questions' ? 'border-purple-600 text-purple-700 bg-white dark:bg-gray-800' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-100'}`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Soru Bankası ({subject.questions?.length || 0})
            </button>
          </div>

          <div className="p-8">
            {activeTab === 'topics' && (
              <div className="flex flex-col md:flex-row gap-8 animate-fadeIn">
                {/* Topic List Sidebar */}
                <div className="w-full md:w-1/3 border-r border-gray-100 dark:border-gray-700 pr-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-800 dark:text-gray-200">Konu Listesi</h3>
                    <button
                      onClick={() => { setEditingTopic({ title: '', content: '' }); setIsAddingTopic(true); }}
                      className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {topics.map(topic => (
                      <div key={topic.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-100 dark:border-gray-700 hover:border-purple-200 group">
                        <span className="font-medium text-sm text-gray-700 dark:text-gray-300 truncate flex-1">{topic.title}</span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditTopicClick(topic)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button onClick={() => handleDeleteTopic(topic.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {topics.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Henüz konu yok.</p>}
                  </div>
                </div>

                {/* Topic Editor */}
                <div className="flex-1">
                  {isAddingTopic ? (
                    <div className="space-y-4 bg-gray-50 dark:bg-gray-700 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
                      <h3 className="font-bold text-purple-900">{editingTopic.id ? 'Konuyu Düzenle' : 'Yeni Konu Ekle'}</h3>
                      <input
                        type="text"
                        placeholder="Konu Başlığı"
                        className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-purple-200"
                        value={editingTopic.title}
                        onChange={e => setEditingTopic({ ...editingTopic, title: e.target.value })}
                      />
                      <textarea
                        value={editingTopic.content}
                        onChange={(e) => setEditingTopic({ ...editingTopic, content: e.target.value })}
                        className="w-full h-[300px] p-4 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none resize-none font-mono text-sm leading-relaxed"
                        placeholder="Konu içeriği (Markdown destekli)..."
                      />
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => setIsAddingTopic(false)}
                          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-200 rounded-lg text-sm font-medium"
                        >
                          İptal
                        </button>
                        <button
                          onClick={handleSaveTopic}
                          className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700 shadow-sm"
                        >
                          Kaydet
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 p-10 bg-gray-50 dark:bg-gray-700 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                      <Edit3 className="w-12 h-12 mb-4 opacity-50" />
                      <p>Düzenlemek için soldan bir konu seçin veya yeni ekleyin.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn">
                {/* Add Question Form */}
                <div className="space-y-5 border-r border-gray-100 dark:border-gray-700 pr-8">
                  <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                    <h3 className="font-bold text-purple-900 flex items-center">
                      <Plus className="w-5 h-5 mr-2" /> Yeni Soru Oluştur
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {/* Test Seçimi */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
                        Hangi Teste Eklensin?
                      </label>
                      <select
                        className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-purple-100 outline-none shadow-sm bg-white dark:bg-gray-800"
                        value={selectedTestId || ''}
                        onChange={(e) => {
                          const testId = e.target.value ? parseInt(e.target.value) : undefined;
                          setSelectedTestId(testId);
                          setNewQuestion({ ...newQuestion, testId });
                        }}
                      >
                        <option value="">Genel Soru Havuzu (Teste atanmamış)</option>
                        {subject.tests?.map(test => (
                          <option key={test.id} value={test.id}>
                            {test.title} ({test.questionCount} soru)
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        {selectedTestId ? 'Soru seçili teste eklenecek' : 'Soru genel havuza eklenecek, sonra teste atayabilirsiniz'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">Soru Metni</label>
                      <textarea
                        className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-purple-100 outline-none shadow-sm transition-all"
                        rows={3}
                        placeholder="Soruyu buraya yazın..."
                        value={newQuestion.text}
                        onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Seçenekler</label>
                      {newQuestion.options?.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2 group">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${newQuestion.correctAnswer === idx ? 'bg-green-500 text-white shadow-md' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'}`}>
                            {String.fromCharCode(65 + idx)}
                          </div>
                          <input
                            type="text"
                            className={`flex-1 p-2.5 border rounded-lg text-sm outline-none transition-all ${newQuestion.correctAnswer === idx ? 'border-green-500 bg-green-50/30' : 'border-gray-200 dark:border-gray-700 focus:border-purple-400'}`}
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
                            className="w-5 h-5 text-purple-600 focus:ring-purple-500 cursor-pointer"
                          />
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">
                        Açıklama <span className="text-gray-400 font-normal">(Opsiyonel)</span>
                      </label>
                      <textarea
                        className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-purple-100 outline-none shadow-sm"
                        rows={2}
                        placeholder="Doğru cevabın nedenini açıklayın..."
                        value={newQuestion.explanation}
                        onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                      />
                    </div>

                    <button
                      onClick={handleAddQuestion}
                      className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
                    >
                      Soruyu Havuza Ekle
                    </button>
                  </div>
                </div>

                {/* Question List */}
                <div className="h-[650px] overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                  <div className="flex items-center justify-between mb-4 sticky top-0 bg-white dark:bg-gray-800 py-2 z-10 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-800 dark:text-gray-200">Soru Listesi</h3>
                    <span className="bg-gray-100 text-gray-600 dark:text-gray-400 px-2 py-1 rounded text-xs font-bold">{localQuestions?.length || 0} Adet</span>
                  </div>

                  {(!localQuestions || localQuestions.length === 0) ? (
                    <div className="text-center py-16 bg-gray-50 dark:bg-gray-700 rounded-2xl border border-dashed border-gray-300">
                      <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">Henüz soru eklenmemiş.</p>
                    </div>
                  ) : (
                    localQuestions.map((q, idx) => (
                      <div key={q.id} className="p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative group hover:border-purple-300 hover:shadow-md transition-all">
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="absolute top-3 right-3 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Soruyu Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="flex gap-3 mb-3">
                          <span className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-700 rounded text-xs font-bold flex items-center justify-center mt-0.5">#{idx + 1}</span>
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-relaxed pr-8">{q.text}</p>
                        </div>

                        <div className="ml-9">
                          <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-green-50 border border-green-100 text-xs text-green-700 mb-2">
                            <CheckCircle2 className="w-3 h-3 mr-1.5" />
                            Doğru: {String.fromCharCode(65 + q.correctAnswer)}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // STUDENT VIEW
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar / Topic Menu */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden sticky top-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 border-b border-gray-100 dark:border-gray-700">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm flex items-center">
                  <Menu className="w-4 h-4 mr-2 text-gray-500" />
                  Konu Başlıkları
                </h3>
              </div>
              <div className="p-2 space-y-1">
                {topics.map((topic, idx) => (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${selectedTopicId === topic.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                      : topic.isCompleted
                        ? 'text-gray-600 dark:text-gray-400 bg-green-50 dark:bg-green-900/10 hover:bg-green-100 dark:hover:bg-green-900/20'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                      }`}
                  >
                    <span className="flex-1 truncate">{idx + 1}. {topic.title}</span>
                    {topic.isCompleted && (
                      <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                    )}
                    {selectedTopicId === topic.id && !topic.isCompleted && (
                      <ChevronRight className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    )}
                  </button>
                ))}
                {topics.length === 0 && <p className="text-xs text-gray-400 text-center py-4">İçerik hazırlanıyor.</p>}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-lg overflow-hidden min-h-[500px]">
              <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
              <div className="p-8 md:p-10">
                {activeTopic ? (
                  <>
                    <div className="mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-2 text-sm font-bold text-indigo-600 mb-2 uppercase tracking-wider">
                        <Star className="w-4 h-4 fill-indigo-600" />
                        Konu Özeti
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 leading-tight">
                        {activeTopic.title}
                      </h2>
                    </div>

                    <div className="prose prose-lg max-w-none">
                      {renderCreativeSummary(activeTopic.content || "")}
                    </div>

                    {/* Konu tamamlama butonu - içerik sonunda */}
                    {onTopicComplete && !activeTopic.isCompleted && (
                      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => onTopicComplete(activeTopic.id.toString(), subject.id.toString())}
                          className="w-full py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 active:bg-green-800 transition-colors flex items-center justify-center gap-2 font-bold text-base shadow-lg hover:shadow-xl"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          Bu Konuyu Tamamladım
                        </button>
                      </div>
                    )}

                    {/* Tamamlanmış konu göstergesi */}
                    {activeTopic.isCompleted && (
                      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-center gap-2 py-4 bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
                          <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                          <span className="text-green-700 dark:text-green-400 font-bold">Bu konu tamamlandı!</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                    <p>Görüntülenecek konu seçin.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar / Actions */}
          <div className="lg:col-span-3 space-y-6">
            <div className="sticky top-6 space-y-6">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl shadow-xl p-6 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white dark:bg-gray-800 opacity-10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

                <div className="relative z-10">
                  <div className="w-12 h-12 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 border border-white/10">
                    <Play className="w-6 h-6 text-white fill-white" />
                  </div>

                  <h3 className="text-xl font-bold mb-2">Kendini Dene</h3>
                  <p className="text-blue-100 text-sm mb-6 leading-relaxed">
                    Bu konuyla ilgili hazırlanan {subject.questionCount || 0} adet soruyu çözerek eksiklerini gör.
                  </p>

                  <button
                    onClick={() => {
                      if (subject.questionCount && subject.questionCount > 0) {
                        if (localQuestions && localQuestions.length > 0) {
                          onStartQuiz();
                        } else if (!questionsLoading) {
                          alert('Sorular yükleniyor, lütfen birkaç saniye bekleyin...');
                        }
                      } else {
                        alert('Bu konu için henüz soru hazırlanmamıştır.');
                      }
                    }}
                    disabled={!subject.questionCount || subject.questionCount === 0 || questionsLoading}
                    className="w-full py-3.5 bg-white dark:bg-gray-800 text-blue-700 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {questionsLoading ? 'Sorular Yükleniyor...' : 'Sınavı Başlat'}
                    {!questionsLoading && <ArrowLeft className="w-4 h-4 rotate-180" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectDetail;
