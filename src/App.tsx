import React from 'react';
import { Menu, Bell, Search, User, LogOut } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import Dashboard from '../components/Dashboard';
import QuizRunner from '../components/QuizRunner';
import SubjectDetail from '../components/SubjectDetail';
import TestSelection from '../components/TestSelection';
import TestDetail from '../components/TestDetail';
import CalendarView from '../components/CalendarView';
import SettingsView from '../components/SettingsView';
import NotesView from '../components/NotesView';
import PracticeExamList from '../components/PracticeExamList';
import PracticeExamDetail from '../components/PracticeExamDetail';
import UsersList from '../components/UsersList';
import MessagesView from '../components/MessagesView';
import SupportTicketForm from '../components/SupportTicketForm'; // ✅ Eklendi
import AdminSupportTickets from '../components/AdminSupportTickets'; // ✅ Eklendi
import LoginView from '../components/LoginView';
import AnalyticsView from '../components/AnalyticsView';

import { ViewState, EventType, Subject } from './types';
import { useAppState } from './hooks/useAppState';
import { useAppHandlers } from './hooks/useAppHandlers';
import { MOCK_USERS, MOCK_QUESTIONS } from './constants/mockData';

const App = () => {
  const state = useAppState();
  const handlers = useAppHandlers(
    // 1. State
    {
      userProfile: state.userProfile,
      userRole: state.userRole,
      subjects: state.subjects,
      practiceExams: state.practiceExams,
      events: state.events,
      announcements: state.announcements,
      messages: state.messages
    },
    // 2. Setters
    {
      setSubjects: state.setSubjects,
      setPracticeExams: state.setPracticeExams,
      setEvents: state.setEvents,
      setAnnouncements: state.setAnnouncements,
      setMessages: state.setMessages,
      setView: state.setView,
      setSelectedChatUser: state.setSelectedChatUser
    },
    // 3. Loaders
    {
      loadSubjects: state.loadSubjects,
      loadUserStats: state.loadUserStats,
      loadMessages: state.loadMessages
    }
  );

  // Calculate Days Left dynamically
  const nextExam = state.events
    .filter(e => e.type === EventType.EXAM && new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const daysLeft = nextExam
    ? Math.ceil((new Date(nextExam.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const activeSubject = state.subjects.find(s => s.id === state.activeSubjectId) || null;
  const activePracticeExam = state.practiceExams.find(e => e.id === state.activePracticeExamId);

  // Search functionality
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = React.useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (query.trim().length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const results: any[] = [];
    const lowerQuery = query.toLowerCase();

    // Derslerde ara
    state.subjects.forEach(subject => {
      if (subject.title.toLowerCase().includes(lowerQuery) ||
        subject.description.toLowerCase().includes(lowerQuery)) {
        results.push({
          type: 'subject',
          title: subject.title,
          description: subject.description,
          action: () => {
            handleSubjectClick(subject);
            setShowSearchResults(false);
            setSearchQuery('');
          }
        });
      }

      // Konularda ara
      subject.topics?.forEach(topic => {
        if (topic.title.toLowerCase().includes(lowerQuery)) {
          results.push({
            type: 'topic',
            title: topic.title,
            description: `${subject.title} - Konu`,
            action: () => {
              handleSubjectClick(subject);
              setShowSearchResults(false);
              setSearchQuery('');
            }
          });
        }
      });

      // Testlerde ara
      subject.tests?.forEach(test => {
        if (test.title.toLowerCase().includes(lowerQuery)) {
          results.push({
            type: 'test',
            title: test.title,
            description: `${subject.title} - ${test.questionCount} soru`,
            action: () => {
              state.setView(ViewState.TEST_SELECTION);
              setShowSearchResults(false);
              setSearchQuery('');
            }
          });
        }
      });
    });

    // Deneme sınavlarında ara
    state.practiceExams.forEach(exam => {
      if (exam.title.toLowerCase().includes(lowerQuery)) {
        results.push({
          type: 'exam',
          title: exam.title,
          description: `Deneme Sınavı - ${exam.questionCount} soru`,
          action: () => {
            state.setView(ViewState.PRACTICE_EXAMS);
            setShowSearchResults(false);
            setSearchQuery('');
          }
        });
      }
    });

    setSearchResults(results.slice(0, 8)); // İlk 8 sonuç
    setShowSearchResults(results.length > 0);
  };

  // View handlers
  const handleSubjectClick = (subject: Subject) => {
    state.setActiveSubjectId(subject.id);
    state.setView(ViewState.SUBJECT_DETAIL);
  };

  const handleStartQuiz = () => {
    state.setQuizSubject(activeSubject);
    state.setIsGeneralExam(false);
    state.setView(ViewState.QUIZ);
  };

  const handleTestSelect = async (subject: Subject, test: any) => {
    console.log('🎯 Test selected:', test.id, 'Question count:', test.questionCount);

    // Test sorularını yükle
    let testQuestions = test.questions || [];

    // Eğer sorular yüklenmemişse, veritabanından çek
    if (testQuestions.length === 0 && test.questionCount > 0) {
      try {
        console.log('🔄 Loading test questions from database...');
        const { supabase } = await import('./lib/supabase');
        const { data, error } = await supabase
          .from('questions')
          .select('*')
          .eq('test_id', test.id.toString())
          .order('id');

        if (error) {
          console.error('❌ Error loading test questions:', error);
        } else if (data && data.length > 0) {
          testQuestions = data.map((q: any) => {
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
          console.log(`✅ Test questions loaded: ${testQuestions.length}`);
        } else {
          console.log('⚠️ No questions found for this test');
        }
      } catch (error) {
        console.error('❌ Error loading test questions:', error);
      }
    }

    console.log('📝 Final test questions:', testQuestions.length);

    // Test'i subject formatına çevir
    const testSubject: Subject = {
      ...subject,
      title: `${subject.title} - ${test.title}`,
      questions: testQuestions,
      questionCount: testQuestions.length
    };
    state.setQuizSubject(testSubject);
    state.setActiveQuizTestId(test.id); // Test ID'yi kaydet
    state.setIsGeneralExam(false);
    state.setView(ViewState.QUIZ);
  };

  const handleStartPracticeExam = (exam: any) => {
    const examSubject: Subject = {
      id: `exam-${exam.id}`,
      title: exam.title,
      description: exam.description,
      icon: 'pen-tool',
      color: '#3b82f6',
      progress: 0,
      questionCount: exam.questions.length,
      questions: exam.questions.length > 0 ? exam.questions : MOCK_QUESTIONS
    };
    state.setQuizSubject(examSubject);
    state.setIsGeneralExam(true);
    state.setView(ViewState.QUIZ);
  };

  const handleEditPracticeExam = (exam: any) => {
    state.setActivePracticeExamId(exam.id);
    state.setView(ViewState.PRACTICE_EXAM_DETAIL);
  };

  const handleEditTest = (subject: Subject, test: any) => {
    state.setActiveTestSubjectId(subject.id);
    state.setActiveTestId(test.id);
    state.setView(ViewState.TEST_DETAIL);
  };

  const handleViewChange = (view: ViewState) => {
    state.setView(view);
    state.setIsMobileMenuOpen(false); // Mobil menüyü kapat
    if (view !== ViewState.MESSAGES) {
      state.setSelectedChatUser(null);
    } else {
      // Mesajlar ekranına geçildiğinde mesajları yeniden yükle
      state.loadMessages();
    }
  };

  const handleBackToSubjects = () => {
    state.setActiveSubjectId(null);
    state.setView(ViewState.SUBJECTS);
  };

  const handleBackToPracticeExams = () => {
    state.setActivePracticeExamId(null);
    state.setView(ViewState.PRACTICE_EXAMS);
  };

  const handleQuizClose = () => {
    state.setQuizSubject(null);
    state.setActiveQuizTestId(null); // Test ID'yi temizle
    if (state.isGeneralExam) {
      state.setView(ViewState.PRACTICE_EXAMS);
    } else {
      state.setView(ViewState.DASHBOARD);
    }
  };

  // Main render
  // Session kontrolü yapılırken loading göster
  if (state.isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (state.currentView === ViewState.LOGIN || !state.userProfile) {
    return <LoginView onLogin={handlers.handleLogin} onRegister={handlers.handleRegister} />;
  }

  const renderContent = () => {
    console.log('🔵 renderContent - currentView:', state.currentView, '| userRole:', state.userRole);

    switch (state.currentView) {
      case ViewState.DASHBOARD:
        // Admin için okunmamış mesaj sayısını hesapla
        const unreadMessagesCount = state.userRole === 'admin'
          ? state.messages.filter(m => m.receiverId === state.userProfile?.id && !m.isRead).length
          : 0;

        return (
          <Dashboard
            userRole={state.userRole}
            userProfile={state.userProfile}
            stats={state.userStats}
            announcements={state.announcements}
            events={state.events}
            setView={handlers.setView}
            unreadMessagesCount={unreadMessagesCount}
          />
        );

      case ViewState.SUBJECTS:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Derslerim</h2>
                <p className="text-gray-500 mt-1">Tüm kayıtlı derslerinize buradan ulaşabilirsiniz.</p>
              </div>
              {state.userRole === 'admin' && (
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-bold border border-purple-200">
                  Admin Modu: Düzenlemek için derse tıklayın
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-8 md:pb-0">
              {state.subjects.map((subject) => (
                <div key={subject.id} className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col">
                  <div className={`h-32 w-full relative overflow-hidden`} style={{ backgroundColor: `${subject.color}20` }}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-white/50 flex items-center justify-center backdrop-blur-sm">
                        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: subject.color }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{subject.title}</h3>
                    <p className="text-sm text-gray-500 mb-4 flex-1 line-clamp-2">{subject.description}</p>

                    <div className="mt-auto">
                      <button
                        onClick={() => handleSubjectClick(subject)}
                        className="w-full py-2.5 px-4 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 text-sm"
                      >
                        {state.userRole === 'admin' ? 'Düzenle / Yönet' : 'İçeriğe Git'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case ViewState.SUBJECT_DETAIL:
        if (!activeSubject) return <div>Subject not found</div>;
        return (
          <SubjectDetail
            subject={activeSubject}
            userRole={state.userRole}
            onStartQuiz={handleStartQuiz}
            onBack={handleBackToSubjects}
            onUpdateSubject={handlers.handleUpdateSubject}
            onTopicComplete={handlers.handleTopicComplete}
          />
        );

      case ViewState.TEST_SELECTION:
        return (
          <TestSelection
            subjects={state.subjects}
            onSelectTest={handleTestSelect}
            userRole={state.userRole}
            onAddTest={handlers.handleAddTest}
            onDeleteTest={handlers.handleDeleteTest}
            onEditTest={handleEditTest}
          />
        );

      case ViewState.TEST_DETAIL:
        const activeTestSubject = state.subjects.find(s => s.id === state.activeTestSubjectId);
        const activeTest = activeTestSubject?.tests?.find(t => t.id === state.activeTestId);
        if (!activeTest || !activeTestSubject) return <div>Test not found</div>;
        return (
          <TestDetail
            test={activeTest}
            subject={activeTestSubject}
            onBack={() => state.setView(ViewState.TEST_SELECTION)}
            onUpdateTest={(test) => handlers.handleUpdateTest(state.activeTestSubjectId!, test)}
          />
        );

      case ViewState.PRACTICE_EXAMS:
        return (
          <PracticeExamList
            exams={state.practiceExams}
            userRole={state.userRole}
            onStartExam={handleStartPracticeExam}
            onAddExam={(title, difficulty) => handlers.handleAddPracticeExam({
              title,
              difficulty,
              description: '',
              duration: 120,
              questions: [],
              questionCount: 0,
              isSolved: false
            })}
            onDeleteExam={handlers.handleDeletePracticeExam}
            onEditExam={handleEditPracticeExam}
          />
        );

      case ViewState.PRACTICE_EXAM_DETAIL:
        if (!activePracticeExam) return <div>Exam not found</div>;
        return (
          <PracticeExamDetail
            exam={activePracticeExam}
            onBack={handleBackToPracticeExams}
            onUpdateExam={handlers.handleUpdatePracticeExam}
          />
        );

      case ViewState.QUIZ:
        if (!state.quizSubject) return <div>Loading Exam...</div>;
        return (
          <QuizRunner
            subject={state.quizSubject}
            onClose={handleQuizClose}
            durationMinutes={state.isGeneralExam ? 120 : undefined}
            testId={state.activeQuizTestId || undefined}
            onReportQuestion={handlers.handleReportQuestion}
            onQuizComplete={handlers.handleQuizComplete}
          />
        );

      case ViewState.STATS:
        return (
          <CalendarView
            events={state.events}
            userRole={state.userRole}
            onAddEvent={handlers.handleAddEvent}
            onDeleteEvent={handlers.handleDeleteEvent}
          />
        );

      case ViewState.USERS:
        return (
          <UsersList
            users={state.users}
            onMessageUser={handlers.handleOpenChat}
          />
        );

      case ViewState.MESSAGES:
        if (state.userRole === 'admin') {
          return (
            <AdminSupportTickets
              messages={state.messages}
              users={state.users}
              currentUserId={state.userProfile?.id || ''}
              onSendMessage={handlers.handleSendMessage}
              onDeleteMessage={handlers.handleDeleteMessage} // ✅ Eklendi
              onMarkAsRead={handlers.handleMarkAsRead} // ✅ Eklendi
            />
          );
        }
        return (
          <SupportTicketForm
            onSendMessage={handlers.handleSendMessage}
            onDeleteMessage={handlers.handleDeleteMessage} // ✅ Eklendi
            messages={state.messages}
            userId={state.userProfile?.id || ''}
          />
        );

      case ViewState.PROFILE:
        return (
          <SettingsView
            userRole={state.userRole}
            userProfile={state.userProfile}
            onUpdateProfile={state.setUserProfile}
          />
        );

      case ViewState.NOTES:
        return (
          <NotesView
            notes={state.notes}
            onAddNote={handlers.handleAddNote}
            onDeleteNote={handlers.handleDeleteNote}
            onUpdateNote={handlers.handleUpdateNote}
          />
        );

      case ViewState.ANALYTICS:
        console.log('🎯 ANALYTICS CASE - Enum match');
        return (
          <AnalyticsView
            subjects={state.subjects}
            userStats={state.userStats}
            userName={state.userProfile?.name}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc] dark:bg-gray-900 font-sans transition-colors">
      <Sidebar
        currentView={state.currentView}
        setView={handleViewChange}
        isMobileMenuOpen={state.isMobileMenuOpen}
        userRole={state.userRole}
        closeMobileMenu={() => state.setIsMobileMenuOpen(false)}
        unreadMessageCount={state.messages.filter(m => !m.isRead && m.receiverId === state.userProfile?.id).length}
      />

      {state.isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          style={{ pointerEvents: 'auto' }}
          onClick={() => state.setIsMobileMenuOpen(false)}
        ></div>
      )}

      <main className="flex-1 flex flex-col min-h-screen w-full relative">
        <header className="h-16 md:h-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 md:px-6 lg:px-10 shadow-sm transition-colors flex-shrink-0 relative z-50">
          <div className="flex items-center">
            <button
              className="md:hidden p-2 mr-4 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => state.setIsMobileMenuOpen(!state.isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 md:hidden">Eğitim Platformu</h1>
          </div>

          <div className="hidden md:block relative w-96">
            <div className="flex items-center bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900 transition-all">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Ders, konu veya test ara..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
                className="bg-transparent border-none focus:outline-none text-sm text-gray-700 dark:text-gray-200 w-full placeholder-gray-400 dark:placeholder-gray-500"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setShowSearchResults(false);
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            {showSearchResults && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowSearchResults(false)}
                />
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-50 max-h-96 overflow-y-auto">
                  <div className="p-2">
                    {searchResults.map((result, index) => (
                      <button
                        key={index}
                        onClick={result.action}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${result.type === 'subject' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                            result.type === 'topic' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                              result.type === 'test' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' :
                                'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                            }`}>
                            {result.type === 'subject' ? '📚' :
                              result.type === 'topic' ? '📖' :
                                result.type === 'test' ? '📝' : '📋'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                              {result.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {result.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center space-x-3 lg:space-x-6">
            <ThemeToggle />

            {/* Notifications */}
            <div className="relative">
              <button
                className="p-2 relative rounded-full transition-colors text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => state.setIsNotificationsOpen(!state.isNotificationsOpen)}
              >
                <Bell className="w-5 h-5" />
                {state.announcements.length > 0 && (
                  <span className="absolute top-1 right-1 px-1.5 min-w-[18px] h-[18px] bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {state.announcements.length}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {state.isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-50 animate-fadeIn max-h-96 overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">Bildirimler</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {state.announcements.length} yeni bildirim
                    </p>
                  </div>

                  <div className="overflow-y-auto flex-1">
                    {state.announcements.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">
                        <Bell className="w-12 h-12 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">Yeni bildirim yok</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {state.announcements.map((announcement) => (
                          <div
                            key={announcement.id}
                            className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                            onClick={() => state.setIsNotificationsOpen(false)}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${announcement.type === 'exam' ? 'bg-red-500' :
                                announcement.type === 'system' ? 'bg-blue-500' :
                                  'bg-green-500'
                                }`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                                  {announcement.title}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {new Date(announcement.date).toLocaleDateString('tr-TR', {
                                    day: 'numeric',
                                    month: 'long',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {state.announcements.length > 0 && (
                    <div className="p-3 border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => {
                          state.setAnnouncements([]);
                          state.setIsNotificationsOpen(false);
                        }}
                        className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                      >
                        Tümünü Temizle
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => state.setIsProfileMenuOpen(!state.isProfileMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {(state.userProfile?.name || state.userProfile?.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{state.userProfile?.name || state.userProfile?.email || 'Kullanıcı'}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{state.userRole === 'admin' ? 'Yönetici' : 'Öğrenci'}</p>
                </div>
              </button>

              {/* Dropdown Menu */}
              {state.isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                  <button
                    onClick={() => {
                      state.setView(ViewState.PROFILE);
                      state.setIsProfileMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Profil Ayarları
                  </button>
                  <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                  <button
                    onClick={handlers.handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10 pb-safe relative w-full" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
          <div className="max-w-[1920px] mx-auto w-full">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
