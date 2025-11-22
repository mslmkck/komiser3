import { useState, useEffect } from 'react';
import { 
  Subject, 
  CalendarEvent, 
  QuestionReport, 
  PracticeExam, 
  Announcement, 
  Note, 
  Message, 
  UserProfile, 
  UserRole, 
  ViewState,
  EventType 
} from '../types';
import { supabase } from '../lib/supabase';

export const useAppState = () => {
  // State Management
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [currentView, setView] = useState<ViewState>(ViewState.LOGIN);
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [quizSubject, setQuizSubject] = useState<Subject | null>(null);
  const [isGeneralExam, setIsGeneralExam] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [reports, setReports] = useState<QuestionReport[]>([]);
  const [practiceExams, setPracticeExams] = useState<PracticeExam[]>([]);
  const [activePracticeExamId, setActivePracticeExamId] = useState<number | null>(null);
  const [activeTestId, setActiveTestId] = useState<number | null>(null);
  const [activeTestSubjectId, setActiveTestSubjectId] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  
  // Authentication State
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true); // Session kontrolü için
  
  // Messages State
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedChatUserId, setSelectedChatUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Users State (for admin)
  const [users, setUsers] = useState<any[]>([]);
  
  // User Stats State (for student dashboard)
  const [userStats, setUserStats] = useState<{
    totalQuestionsSolved: number;
    successRate: number;
    weeklyActivity: { day: string; count: number }[];
    recentActivities: any[];
  }>({
    totalQuestionsSolved: 0,
    successRate: 0,
    weeklyActivity: [],
    recentActivities: []
  });

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Load user profile from database
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (userData) {
            const userDataTyped = userData as any;
            setUserProfile({
              id: userDataTyped.id,
              name: userDataTyped.name,
              email: userDataTyped.email,
              role: userDataTyped.role,
              avatarUrl: userDataTyped.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userDataTyped.name}`
            });
            setUserRole(userDataTyped.role);
            setView(ViewState.DASHBOARD);
          }
        }
      } catch (error) {
        console.error('Session check error:', error);
      } finally {
        setIsCheckingSession(false); // Session kontrolü tamamlandı
      }
    };
    checkSession();
  }, []);

  // Load data from Supabase
  useEffect(() => {
    if (userProfile) {
      loadSubjects();
      loadAnnouncements();
      loadPracticeExams();
      loadEvents();
      loadNotes();
      loadMessages();
      loadReports();
      loadUsers();
      loadUserStats();
    }
  }, [userProfile]);

  // Realtime subscriptions for automatic updates
  useEffect(() => {
    if (!userProfile) return;

    console.log('🔴 Setting up realtime subscriptions...');

    // Subjects realtime
    const subjectsChannel = supabase
      .channel('subjects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subjects' }, () => {
        console.log('📚 Subjects updated, reloading...');
        loadSubjects();
      })
      .subscribe();

    // Topics realtime
    const topicsChannel = supabase
      .channel('topics-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'topics' }, () => {
        console.log('📖 Topics updated, reloading...');
        loadSubjects(); // Topics subjects içinde yükleniyor
      })
      .subscribe();

    // Questions realtime
    const questionsChannel = supabase
      .channel('questions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questions' }, () => {
        console.log('❓ Questions updated, reloading...');
        loadSubjects(); // Questions subjects içinde yükleniyor
      })
      .subscribe();

    // Announcements realtime
    const announcementsChannel = supabase
      .channel('announcements-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        console.log('📢 Announcements updated, reloading...');
        loadAnnouncements();
      })
      .subscribe();

    // Messages realtime - tüm değişiklikleri dinle
    const messagesChannel = supabase
      .channel('messages-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
        console.log('💬 Message change detected:', payload.eventType);
        loadMessages();
      })
      .subscribe();

    // Quiz results realtime - istatistikler için
    const quizResultsChannel = supabase
      .channel('quiz-results-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'quiz_results' }, () => {
        console.log('📊 Quiz result added, updating stats...');
        loadUserStats();
        loadSubjects(); // Progress güncellemesi için
      })
      .subscribe();

    // Topic progress realtime - konu tamamlama için
    const topicProgressChannel = supabase
      .channel('topic-progress-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'topic_progress' }, () => {
        console.log('✅ Topic progress updated...');
        loadSubjects(); // Progress güncellemesi için
      })
      .subscribe();

    // Calendar events realtime
    const eventsChannel = supabase
      .channel('events-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' }, () => {
        console.log('📅 Events updated, reloading...');
        loadEvents();
      })
      .subscribe();

    // Cleanup subscriptions on unmount
    return () => {
      console.log('🔴 Cleaning up realtime subscriptions...');
      subjectsChannel.unsubscribe();
      topicsChannel.unsubscribe();
      questionsChannel.unsubscribe();
      announcementsChannel.unsubscribe();
      messagesChannel.unsubscribe();
      quizResultsChannel.unsubscribe();
      topicProgressChannel.unsubscribe();
      eventsChannel.unsubscribe();
    };
  }, [userProfile]);

  const loadSubjects = async () => {
    try {
      console.log('🔄 Loading subjects...');
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('title');

      if (error) {
        console.error('❌ Error loading subjects:', error);
        throw error;
      }
      
      console.log('✅ Subjects loaded:', data?.length || 0);

      const subjectsWithDetails = await Promise.all(
        (data as any[]).map(async (subject: any) => {
          const { count: topicCount } = await supabase
            .from('topics')
            .select('*', { count: 'exact', head: true })
            .eq('subject_id', subject.id);

          const { count: questionCount } = await supabase
            .from('questions')
            .select('*', { count: 'exact', head: true })
            .eq('subject_id', subject.id);

          const { data: quizResults } = await supabase
            .from('quiz_results')
            .select('*')
            .eq('user_id', userProfile?.id)
            .eq('subject_id', subject.id);

          const totalQuestions = quizResults?.reduce((sum, result) => sum + result.total_questions, 0) || 0;
          const correctAnswers = quizResults?.reduce((sum, result) => sum + result.correct_answers, 0) || 0;
          const progress = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

          // Load topics for this subject
          const { data: topicsData } = await supabase
            .from('topics')
            .select('*')
            .eq('subject_id', subject.id)
            .order('id');

          // Load topic progress for current user
          const { data: topicProgressData } = await supabase
            .from('topic_progress')
            .select('topic_id, is_completed')
            .eq('user_id', userProfile?.id)
            .eq('subject_id', subject.id);

          const completedTopicIds = new Set(
            topicProgressData?.filter(tp => tp.is_completed).map(tp => tp.topic_id) || []
          );

          // Load questions for this subject
          const { data: questionsData } = await supabase
            .from('questions')
            .select('*')
            .eq('subject_id', subject.id)
            .order('id');

          // Load tests for this subject
          const { data: testsData } = await supabase
            .from('subject_tests')
            .select('*')
            .eq('subject_id', subject.id)
            .order('id');

          // Load questions for each test
          const testsWithQuestions = await Promise.all(
            (testsData as any[] || []).map(async (test: any) => {
              console.log(`🔍 Loading questions for test ${test.id} (${test.title})`);
              
              const { data: testQuestionsData, error: testQuestionsError } = await supabase
                .from('questions')
                .select('*')
                .eq('test_id', test.id)
                .order('id');

              if (testQuestionsError) {
                console.error(`❌ Error loading questions for test ${test.id}:`, testQuestionsError);
              } else {
                console.log(`✅ Loaded ${testQuestionsData?.length || 0} questions for test ${test.id}`);
              }

              return {
                id: parseInt(test.id),
                title: test.title,
                description: test.description,
                difficulty: test.difficulty,
                questionCount: testQuestionsData?.length || 0,
                questions: (testQuestionsData as any[] || []).map((q: any) => ({
                  id: parseInt(q.id),
                  text: q.text,
                  options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
                  correctAnswer: q.correct_answer,
                  explanation: q.explanation,
                  subjectId: q.subject_id,
                  testId: q.test_id ? parseInt(q.test_id) : undefined
                }))
              };
            })
          );

          return {
            id: subject.id,
            title: subject.title,
            description: subject.description,
            icon: subject.icon,
            color: subject.color,
            questionCount: questionCount || 0,
            progress,
            topics: (topicsData as any[] || []).map((t: any) => ({
              id: parseInt(t.id),
              title: t.title,
              content: t.content,
              isCompleted: completedTopicIds.has(t.id.toString())
            })),
            questions: (questionsData as any[] || []).map((q: any) => ({
              id: parseInt(q.id),
              text: q.text,
              options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
              correctAnswer: q.correct_answer,
              explanation: q.explanation,
              subjectId: q.subject_id,
              testId: q.test_id ? parseInt(q.test_id) : undefined
            })),
            tests: testsWithQuestions
          };
        })
      );

      setSubjects(subjectsWithDetails);
      console.log('✅ Subjects set to state:', subjectsWithDetails.length);
    } catch (error) {
      console.error('❌ Error loading subjects:', error);
    }
  };

  const loadAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      const announcementsData = (data as any[]).map((ann: any) => ({
        id: parseInt(ann.id),
        title: ann.title,
        type: ann.type as 'exam' | 'system' | 'content',
        date: ann.created_at
      }));

      setAnnouncements(announcementsData);
    } catch (error) {
      console.error('Error loading announcements:', error);
    }
  };

  const loadPracticeExams = async () => {
    try {
      const { data, error } = await supabase
        .from('practice_exams')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const examsData = (data as any[]).map((exam: any) => ({
        id: parseInt(exam.id),
        title: exam.title,
        description: exam.description,
        duration: exam.duration,
        difficulty: exam.difficulty as 'Kolay' | 'Orta' | 'Zor',
        questionCount: exam.question_count,
        questions: [],
        isSolved: false
      }));

      setPracticeExams(examsData);
    } catch (error) {
      console.error('Error loading practice exams:', error);
    }
  };

  const loadEvents = async () => {
    if (!userProfile) return;
    
    try {
      console.log('📅 Loading events...');
      
      // Admin tüm etkinlikleri görebilir, öğrenciler sadece aktif olanları
      let query = supabase
        .from('calendar_events')
        .select('*');

      if (userRole === 'student') {
        // Öğrenciler sadece aktif etkinlikleri görür
        query = query.eq('is_active', true);
      }
      // Admin için filtre yok, tüm etkinlikleri görür

      const { data, error } = await query.order('event_date', { ascending: true });

      if (error) throw error;

      console.log('✅ Events loaded:', data?.length || 0);

      const eventsData = (data as any[]).map((event: any) => ({
        id: parseInt(event.id),
        title: event.title,
        date: event.event_date, // Supabase'de event_date olarak kayıtlı
        time: event.event_time || event.time,
        type: event.type as EventType,
        description: event.description || undefined
      }));

      setEvents(eventsData);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const loadNotes = async () => {
    if (!userProfile) return;
    
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', userProfile.id)
        .order('created_at', { ascending: false });

      if (error) {
        // Notes tablosu yoksa sessizce atla
        if (error.code === 'PGRST204' || error.message?.includes('does not exist')) {
          console.log('⚠️ notes tablosu bulunamadı, atlanıyor');
          return;
        }
        throw error;
      }

      const notesData = (data as any[]).map((note: any) => ({
        id: parseInt(note.id),
        title: note.title,
        content: note.content,
        date: note.created_at,
        color: note.color
      }));

      setNotes(notesData);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const loadMessages = async () => {
    if (!userProfile) return;
    
    try {
      console.log('📬 Loading messages for user:', userProfile.id);
      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:sender_id(*), receiver:receiver_id(*)')
        .or(`sender_id.eq.${userProfile.id},receiver_id.eq.${userProfile.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error loading messages:', error);
        throw error;
      }

      console.log('✅ Messages loaded:', data?.length || 0);

      const messagesData = (data as any[]).map((msg: any) => ({
        id: isNaN(parseInt(msg.id)) ? Date.now() : parseInt(msg.id),
        senderId: msg.sender_id,
        receiverId: msg.receiver_id,
        content: msg.content,
        timestamp: msg.created_at,
        isRead: msg.is_read
      }));

      setMessages(messagesData);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const loadReports = async () => {
    if (userRole !== 'admin') return;
    
    try {
      const { data, error } = await supabase
        .from('question_reports')
        .select('*, questions:question_id(*), users:reporter_id(*)') // Tablo isimleri çoğul olmalı
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.log('⚠️ question_reports yüklenemedi:', error.message);
        return;
      }

      const reportsData = (data as any[]).map((report: any) => ({
        id: parseInt(report.id),
        questionId: parseInt(report.question_id),
        questionText: report.questions?.text || '',
        userId: report.reporter_id,
        userName: report.users?.name || '',
        reason: report.reason,
        date: report.created_at,
        status: report.status as 'pending' | 'resolved'
      }));

      setReports(reportsData);
    } catch (error) {
      console.error('Error loading reports:', error);
    }
  };

  const loadUsers = async () => {
    
    try {
      console.log('🔄 Loading users...');
      
      // Admin ise öğrencileri, öğrenci ise admin'i yükle
      const targetRole = userRole === 'admin' ? 'student' : 'admin';
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', targetRole)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error loading users:', error);
        return;
      }

      if (!data || data.length === 0) {
        console.log('ℹ️ No users found');
        setUsers([]);
        return;
      }

      console.log('📊 Found users:', data.length);

      // Eğer öğrenci ise, admin'i basit formatta döndür
      if (userRole === 'student') {
        const adminUsers = (data as any[]).map((user: any) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          status: 'active',
          lastLogin: new Date(user.created_at).toLocaleDateString('tr-TR'),
          totalQuestionsSolved: 0,
          averageScore: 0,
          subjectPerformance: [],
          recentExams: []
        }));
        setUsers(adminUsers);
        return;
      }

      // Her öğrenci için istatistikleri hesapla
      const usersWithStats = await Promise.all(
        (data as any[]).map(async (user: any) => {
          try {
            // Quiz sonuçlarını çek
            const { data: quizResults, error: quizError } = await supabase
              .from('quiz_results')
              .select('*')
              .eq('user_id', user.id)
              .order('completed_at', { ascending: false });

            if (quizError) {
              console.warn('⚠️ Could not load quiz results for user:', user.id, quizError);
            }

            // Toplam çözülen soru
            const totalQuestions = quizResults?.reduce((sum, result) => sum + (result.total_questions || 0), 0) || 0;
            
            // Toplam doğru cevap
            const totalCorrect = quizResults?.reduce((sum, result) => sum + (result.correct_answers || 0), 0) || 0;
            
            // Ortalama başarı
            const averageScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

            // Ders bazlı performans
            const subjectPerformance: any[] = [];
            if (quizResults && quizResults.length > 0) {
              const subjectMap = new Map<string, { total: number; correct: number }>();
              
              quizResults.forEach(result => {
                const subjectId = result.subject_id;
                if (subjectId) {
                  if (!subjectMap.has(subjectId)) {
                    subjectMap.set(subjectId, { total: 0, correct: 0 });
                  }
                  const stats = subjectMap.get(subjectId)!;
                  stats.total += result.total_questions || 0;
                  stats.correct += result.correct_answers || 0;
                }
              });

              // Subject başlıklarını al
              for (const [subjectId, stats] of subjectMap.entries()) {
                try {
                  const { data: subjectData } = await supabase
                    .from('subjects')
                    .select('title')
                    .eq('id', subjectId)
                    .single();

                  const score = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
                  
                  subjectPerformance.push({
                    subjectTitle: subjectData?.title || subjectId,
                    score
                  });
                } catch (err) {
                  console.warn('⚠️ Could not load subject:', subjectId);
                }
              }
            }

            // Son sınavlar
            const recentExams = quizResults?.slice(0, 5).map(result => ({
              title: result.subject_id || 'Genel Quiz',
              date: new Date(result.completed_at).toLocaleDateString('tr-TR', { 
                day: 'numeric', 
                month: 'short' 
              }),
              score: result.score_percentage
            })) || [];

            return {
              id: user.id,
              name: user.name,
              email: user.email,
              status: 'active',
              lastLogin: new Date(user.created_at).toLocaleDateString('tr-TR'),
              totalQuestionsSolved: totalQuestions,
              averageScore,
              subjectPerformance,
              recentExams
            };
          } catch (userError) {
            console.error('❌ Error processing user:', user.id, userError);
            // Hata olsa bile kullanıcıyı temel bilgilerle döndür
            return {
              id: user.id,
              name: user.name,
              email: user.email,
              status: 'active',
              lastLogin: new Date(user.created_at).toLocaleDateString('tr-TR'),
              totalQuestionsSolved: 0,
              averageScore: 0,
              subjectPerformance: [],
              recentExams: []
            };
          }
        })
      );

      console.log('✅ Users loaded with stats:', usersWithStats.length);
      setUsers(usersWithStats);
    } catch (error) {
      console.error('❌ Critical error loading users:', error);
      // Hata olsa bile boş array set et, sayfa çökmesin
      setUsers([]);
    }
  };

  const loadUserStats = async () => {
    if (!userProfile || userRole !== 'student') return;
    
    try {
      console.log('📊 Loading user stats...');
      
      // Quiz results'tan istatistikleri çek
      const { data: quizResults, error } = await supabase
        .from('quiz_results')
        .select('*')
        .eq('user_id', userProfile.id)
        .order('completed_at', { ascending: false });

      if (error) {
        console.error('❌ Error loading quiz results:', error);
        return;
      }

      if (!quizResults || quizResults.length === 0) {
        console.log('ℹ️ No quiz results found');
        return;
      }

      // Toplam çözülen soru sayısı
      const totalQuestions = quizResults.reduce((sum, result) => sum + (result.total_questions || 0), 0);
      
      // Toplam doğru cevap sayısı
      const totalCorrect = quizResults.reduce((sum, result) => sum + (result.correct_answers || 0), 0);
      
      // Başarı oranı
      const successRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

      // Haftalık aktivite (son 7 gün)
      const today = new Date();
      const weekDays = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
      const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        const dayName = weekDays[date.getDay()];
        
        // Bu güne ait quiz sonuçlarını say
        const dayResults = quizResults.filter(result => {
          const resultDate = new Date(result.completed_at);
          return resultDate.toDateString() === date.toDateString();
        });
        
        const count = dayResults.reduce((sum, result) => sum + (result.total_questions || 0), 0);
        
        return { day: dayName, count };
      });

      // Tamamlanan konuları çek
      const { data: topicProgress, error: topicError } = await supabase
        .from('topic_progress')
        .select('*')
        .eq('user_id', userProfile.id)
        .eq('is_completed', true)
        .order('completed_at', { ascending: false })
        .limit(10);

      if (topicError) {
        console.warn('⚠️ Could not load topic progress:', topicError);
      }

      console.log('📚 Topic progress loaded:', topicProgress?.length || 0);

      // Quiz sonuçları ve konu tamamlamalarını birleştir
      const quizActivities = quizResults.slice(0, 5).map(result => ({
        title: result.subject_id ? `Quiz - ${result.subject_id}` : 'Genel Quiz',
        type: 'Quiz',
        score: `%${result.score_percentage}`,
        date: new Date(result.completed_at).toLocaleDateString('tr-TR', { 
          day: 'numeric', 
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        }),
        correct: result.correct_answers,
        total: result.total_questions,
        timestamp: new Date(result.completed_at).getTime()
      }));

      // Topic progress için subject ve topic bilgilerini al
      const topicActivities = await Promise.all(
        (topicProgress || []).map(async (tp: any) => {
          // Subject bilgisini al
          const subject = subjects.find(s => s.id === tp.subject_id);
          const subjectTitle = subject?.title || tp.subject_id;
          
          // Topic bilgisini al
          const topic = subject?.topics?.find(t => t.id.toString() === tp.topic_id);
          const topicTitle = topic?.title || `Konu ${tp.topic_id}`;
          
          return {
            title: subjectTitle,
            type: 'Topic',
            score: '✓',
            date: new Date(tp.completed_at).toLocaleDateString('tr-TR', { 
              day: 'numeric', 
              month: 'short',
              hour: '2-digit',
              minute: '2-digit'
            }),
            topicTitle: topicTitle,
            timestamp: new Date(tp.completed_at).getTime()
          };
        })
      );

      console.log('📊 Activities:', { quiz: quizActivities.length, topics: topicActivities.length });

      // Tüm aktiviteleri birleştir ve tarihe göre sırala
      const allActivities = [...quizActivities, ...topicActivities]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10)
        .map(({ timestamp, ...rest }) => rest); // timestamp'i kaldır

      setUserStats({
        totalQuestionsSolved: totalQuestions,
        successRate,
        weeklyActivity,
        recentActivities: allActivities
      });

      console.log('✅ User stats loaded:', { totalQuestions, successRate, activities: allActivities.length });
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  return {
    // State
    subjects,
    currentView,
    activeSubjectId,
    quizSubject,
    isGeneralExam,
    isMobileMenuOpen,
    isNotificationsOpen,
    events,
    reports,
    practiceExams,
    activePracticeExamId,
    activeTestId,
    activeTestSubjectId,
    announcements,
    notes,
    userRole,
    isProfileMenuOpen,
    userProfile,
    messages,
    selectedChatUserId,
    loading,
    users,
    isCheckingSession,
    userStats,
    
    // Setters
    setSubjects,
    setView,
    setActiveSubjectId,
    setQuizSubject,
    setIsGeneralExam,
    setIsMobileMenuOpen,
    setIsNotificationsOpen,
    setEvents,
    setReports,
    setPracticeExams,
    setActivePracticeExamId,
    setActiveTestId,
    setActiveTestSubjectId,
    setAnnouncements,
    setNotes,
    setUserRole,
    setIsProfileMenuOpen,
    setUserProfile,
    setMessages,
    setSelectedChatUser,
    setLoading,
    setUsers,
    
    // Loaders
    loadSubjects,
    loadAnnouncements,
    loadPracticeExams,
    loadEvents,
    loadNotes,
    loadMessages,
    loadReports,
    loadUsers,
    loadUserStats
  };
};


