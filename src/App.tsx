import React from 'react';
import { Menu, Bell, Search, User, LogOut } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import Dashboard from '../components/Dashboard';
import QuizRunner from '../components/QuizRunner';
import SubjectDetail from '../components/SubjectDetail';
import TestSelection from '../components/TestSelection';
import CalendarView from '../components/CalendarView';
import SettingsView from '../components/SettingsView';
import NotesView from '../components/NotesView';
import PracticeExamList from '../components/PracticeExamList';
import PracticeExamDetail from '../components/PracticeExamDetail';
import UsersList from '../components/UsersList';
import MessagesView from '../components/MessagesView';
import LoginView from '../components/LoginView';
import { ViewState, EventType, Subject } from './types';
import { useAppState } from './hooks/useAppState';
import { useAppHandlers } from './hooks/useAppHandlers';
import { MOCK_USERS, MOCK_QUESTIONS } from './constants/mockData';

const App = () => {
  const state = useAppState();
  const handlers = useAppHandlers({
    userProfile: state.userProfile,
    userRole: state.userRole,
    setUserProfile: state.setUserProfile,
    setUserRole: state.setUserRole,
    setView: state.setView,
    setIsProfileMenuOpen: state.setIsProfileMenuOpen,
    setQuizSubject: state.setQuizSubject,
    setActiveSubjectId: state.setActiveSubjectId,
    setSubjects: state.setSubjects,
    setAnnouncements: state.setAnnouncements,
    setEvents: state.setEvents,
    setNotes: state.setNotes,
    setReports: state.setReports,
    setPracticeExams: state.setPracticeExams,
    setMessages: state.setMessages,
    setSelectedChatUser: state.setSelectedChatUser,
    setLoading: state.setLoading,
    loadSubjects: state.loadSubjects,
    loadUsers: state.loadUsers,
    loadUserStats: state.loadUserStats
  });

  // Calculate Days Left dynamically
  const nextExam = state.events
    .filter(e => e.type === EventType.EXAM && new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const daysLeft = nextExam 
    ? Math.ceil((new Date(nextExam.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) 
    : null;

  const activeSubject = state.subjects.find(s => s.id === state.activeSubjectId) || null;
  const activePracticeExam = state.practiceExams.find(e => e.id === state.activePracticeExamId);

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

  const handleTestSelect = (subject: Subject) => {
    state.setQuizSubject(subject);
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

  const handleViewChange = (view: ViewState) => {
    state.setView(view);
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
    switch (state.currentView) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            subjects={state.subjects} 
            setView={handleViewChange} 
            daysLeft={daysLeft} 
            announcements={state.announcements}
            userRole={state.userRole}
            onAddAnnouncement={handlers.handleAddAnnouncement}
            onDeleteAnnouncement={handlers.handleDeleteAnnouncement}
            pendingReports={state.reports}
            onNavigateToCalendar={() => state.setView(ViewState.STATS)}
            userStats={state.userStats}
            userName={state.userProfile?.name}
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
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
            onSelectSubject={handleTestSelect} 
          />
        );

      case ViewState.PRACTICE_EXAMS:
        return (
          <PracticeExamList 
            exams={state.practiceExams}
            userRole={state.userRole}
            onStartExam={handleStartPracticeExam}
            onAddExam={handlers.handleAddPracticeExam}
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
        return (
          <MessagesView 
             userRole={state.userRole}
             currentUserId={state.userProfile.id}
             messages={state.messages}
             users={state.users}
             onSendMessage={handlers.handleSendMessage}
             initialSelectedUserId={state.selectedChatUserId}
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

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-gray-900 font-sans transition-colors">
      <Sidebar 
        currentView={state.currentView} 
        setView={handleViewChange} 
        isMobileMenuOpen={state.isMobileMenuOpen}
        userRole={state.userRole}
      />
      
      {state.isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => state.setIsMobileMenuOpen(false)}
        ></div>
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 lg:px-10 z-10 shadow-sm transition-colors">
          <div className="flex items-center">
             <button 
               className="md:hidden p-2 mr-4 text-gray-600 hover:bg-gray-100 rounded-lg"
               onClick={() => state.setIsMobileMenuOpen(!state.isMobileMenuOpen)}
             >
               <Menu className="w-6 h-6" />
             </button>
             <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 md:hidden">Eğitim Platformu</h1>
          </div>

          <div className="hidden md:flex items-center bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full px-4 py-2.5 w-96 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900 transition-all">
            <Search className="w-4 h-4 text-gray-400 mr-2" />
            <input 
              type="text" 
              placeholder="Ders, konu veya test ara..." 
              className="bg-transparent border-none focus:outline-none text-sm text-gray-700 dark:text-gray-200 w-full placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <div className="flex items-center space-x-3 lg:space-x-6">
            <ThemeToggle />
            
            <button 
              className="p-2 relative rounded-full transition-colors text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              onClick={() => state.setIsNotificationsOpen(!state.isNotificationsOpen)}
            >
              <Bell className="w-5 h-5" />
              {state.announcements.length > 0 && (
                 <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
              )}
            </button>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => state.setIsProfileMenuOpen(!state.isProfileMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {state.userProfile?.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{state.userProfile?.name}</p>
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

        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
