import { 
  Subject, 
  CalendarEvent, 
  PracticeExam, 
  Announcement, 
  Note, 
  UserProfile, 
  UserRole, 
  ViewState,
  EventType 
} from '../types';
import { supabase } from '../lib/supabase';

interface UseAppHandlersProps {
  userProfile: UserProfile | null;
  userRole: UserRole;
  setUserProfile: (profile: UserProfile | null) => void;
  setUserRole: (role: UserRole) => void;
  setView: (view: ViewState) => void;
  setIsProfileMenuOpen: (open: boolean) => void;
  setQuizSubject: (subject: Subject | null) => void;
  setActiveSubjectId: (id: string | null) => void;
  setSubjects: (subjects: Subject[] | ((prev: Subject[]) => Subject[])) => void;
  setAnnouncements: (announcements: Announcement[] | ((prev: Announcement[]) => Announcement[])) => void;
  setEvents: (events: CalendarEvent[] | ((prev: CalendarEvent[]) => CalendarEvent[])) => void;
  setNotes: (notes: Note[] | ((prev: Note[]) => Note[])) => void;
  setReports: (reports: any[] | ((prev: any[]) => any[])) => void;
  setPracticeExams: (exams: PracticeExam[] | ((prev: PracticeExam[]) => PracticeExam[])) => void;
  setMessages: (messages: any[] | ((prev: any[]) => any[])) => void;
  setSelectedChatUser: (userId: string | null) => void;
  setLoading: (loading: boolean) => void;
  loadSubjects: () => Promise<void>;
  loadUsers: () => Promise<void>;
  loadUserStats: () => Promise<void>;
}

export const useAppHandlers = (props: UseAppHandlersProps) => {
  const {
    userProfile,
    userRole,
    setUserProfile,
    setUserRole,
    setView,
    setIsProfileMenuOpen,
    setQuizSubject,
    setActiveSubjectId,
    setSubjects,
    setAnnouncements,
    setEvents,
    setNotes,
    setReports,
    setPracticeExams,
    setMessages,
    loadSubjects,
    loadUsers,
    loadUserStats,
    setSelectedChatUser,
    setLoading
  } = props;

  const handleLogin = async (email: string, password: string) => {
    try {
      setLoading(true);
      
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        alert('Giriş başarısız: ' + authError.message);
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (userError || !userData) {
        alert('Kullanıcı profili yüklenemedi: ' + (userError?.message || 'Kullanıcı bulunamadı'));
        return;
      }

      const userDataTyped = userData as any;

      const profile: UserProfile = {
        id: userDataTyped.id,
        name: userDataTyped.name,
        email: userDataTyped.email,
        role: userDataTyped.role as UserRole,
        avatarUrl: userDataTyped.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userDataTyped.name}`
      };

      setUserProfile(profile);
      setUserRole(userDataTyped.role as UserRole);
      setView(ViewState.DASHBOARD);
      
    } catch (error) {
      console.error('Login error:', error);
      alert('Giriş sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      setLoading(true);
      
      // Create auth user with metadata
      // The database trigger will automatically create the user profile
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
            role: 'student',
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
          }
        }
      });

      if (authError) {
        alert('Kayıt başarısız: ' + authError.message);
        return;
      }

      if (!authData.user) {
        alert('Kullanıcı oluşturulamadı.');
        return;
      }

      // Wait a bit for the trigger to create the profile
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Fetch the created profile
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (userError || !userData) {
        // If profile doesn't exist yet, use metadata
        console.warn('Profil henüz oluşturulmadı, metadata kullanılıyor');
        const profile: UserProfile = {
          id: authData.user.id,
          name: name,
          email: email,
          role: 'student',
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
        };

        setUserProfile(profile);
        setUserRole('student');
        setView(ViewState.DASHBOARD);
        alert('Kayıt başarılı! Hoş geldiniz.');
        return;
      }

      // Use the profile from database
      const userDataTyped = userData as any;
      const profile: UserProfile = {
        id: userDataTyped.id,
        name: userDataTyped.name,
        email: userDataTyped.email,
        role: userDataTyped.role as UserRole,
        avatarUrl: userDataTyped.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
      };

      setUserProfile(profile);
      setUserRole(userDataTyped.role as UserRole);
      setView(ViewState.DASHBOARD);
      
      alert('Kayıt başarılı! Hoş geldiniz.');
      
    } catch (error) {
      console.error('Registration error:', error);
      alert('Kayıt sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUserProfile(null);
      setView(ViewState.LOGIN);
      setIsProfileMenuOpen(false);
      setQuizSubject(null);
      setActiveSubjectId(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleUpdateSubject = async (updatedSubject: Subject) => {
    try {
      console.log('🔄 Updating subject:', updatedSubject.id, updatedSubject.title);
      
      // 1. Update subject basic info (sadece var olan kolonları güncelle)
      const { error: subjectError } = await (supabase as any)
        .from('subjects')
        .update({
          title: updatedSubject.title,
          description: updatedSubject.description,
          icon: updatedSubject.icon,
          color: updatedSubject.color,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedSubject.id);

      if (subjectError) {
        console.error('❌ Subject update error:', subjectError);
        throw subjectError;
      }

      console.log('✅ Subject updated in Supabase');

      // 2. Update/Insert Topics
      if (updatedSubject.topics && updatedSubject.topics.length > 0) {
        console.log('🔄 Updating topics...');
        
        // Delete old topics for this subject
        await supabase
          .from('topics')
          .delete()
          .eq('subject_id', updatedSubject.id);

        // Insert new topics (ID'yi belirtme, Supabase otomatik oluştursun)
        const topicsToInsert = updatedSubject.topics.map(topic => ({
          subject_id: updatedSubject.id.toString(),
          title: topic.title,
          content: topic.content
        }));

        const { error: topicsError } = await supabase
          .from('topics')
          .insert(topicsToInsert);

        if (topicsError) {
          console.error('❌ Topics update error:', topicsError);
        } else {
          console.log('✅ Topics updated:', topicsToInsert.length);
        }
      }

      // 3. Update/Insert Questions
      if (updatedSubject.questions && updatedSubject.questions.length > 0) {
        console.log('🔄 Updating questions...');
        
        // Delete old questions for this subject
        await supabase
          .from('questions')
          .delete()
          .eq('subject_id', updatedSubject.id);

        // Insert new questions (ID'yi belirtme, Supabase otomatik oluştursun)
        const questionsToInsert = updatedSubject.questions.map(q => ({
          subject_id: updatedSubject.id.toString(),
          test_id: q.testId ? parseInt(q.testId.toString()) : null, // Test ID'yi kaydet
          text: q.text,
          options: JSON.stringify(q.options),
          correct_answer: q.correctAnswer,
          explanation: q.explanation || ''
        }));

        const { error: questionsError } = await supabase
          .from('questions')
          .insert(questionsToInsert);

        if (questionsError) {
          console.error('❌ Questions update error:', questionsError);
        } else {
          console.log('✅ Questions updated:', questionsToInsert.length);
        }
      }

      // Update local state
      setSubjects(prev => prev.map(s => s.id === updatedSubject.id ? updatedSubject : s));

      // Add announcement to Supabase (not just local state)
      if (userRole === 'admin') {
        try {
          const announcementTitle = `${updatedSubject.title} dersi güncellendi.`;
          const { data: announcementData, error: announcementError } = await supabase
            .from('announcements')
            .insert([{ 
              title: announcementTitle, 
              type: 'content' 
            }] as any)
            .select()
            .single();

          if (!announcementError && announcementData) {
            const dataTyped = announcementData as any;
            const newAnnouncement: Announcement = {
              id: parseInt(dataTyped.id),
              title: announcementTitle,
              type: 'content',
              date: dataTyped.created_at
            };
            setAnnouncements(prev => [newAnnouncement, ...prev]);
            console.log('✅ Announcement created in Supabase');
          }
        } catch (announcementError) {
          console.error('⚠️ Could not create announcement:', announcementError);
          // Duyuru oluşturulamazsa devam et, ana işlem başarılı
        }
      }

      console.log('✅ Subject updated successfully');
    } catch (error) {
      console.error('Error updating subject:', error);
      alert('Ders güncellenirken bir hata oluştu: ' + (error as any).message);
    }
  };

  const handleAddAnnouncement = async (title: string, type: 'exam' | 'system' | 'content') => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .insert([{ title, type }] as any)
        .select()
        .single();

      if (error || !data) throw error || new Error('No data returned');

      const dataTyped = data as any;

      const newAnnouncement: Announcement = {
        id: parseInt(dataTyped.id),
        title,
        type,
        date: dataTyped.created_at
      };
      setAnnouncements(prev => [newAnnouncement, ...prev]);
    } catch (error) {
      console.error('Error adding announcement:', error);
      alert('Duyuru eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id.toString());

      if (error) throw error;

      setAnnouncements(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Duyuru silinirken bir hata oluştu.');
    }
  };

  const handleReportQuestion = async (questionId: number, questionText: string, reason: string) => {
    if (!userProfile) return;
    
    try {
      const { data, error } = await supabase
        .from('question_reports')
        .insert([{
          question_id: questionId.toString(),
          user_id: userProfile.id,
          reason,
          status: 'pending'
        }] as any)
        .select()
        .single();

      if (error || !data) throw error || new Error('No data returned');

      const dataTyped = data as any;

      const newReport = {
        id: parseInt(dataTyped.id),
        questionId,
        questionText,
        userId: userProfile.id,
        userName: userProfile.name,
        reason,
        date: dataTyped.created_at,
        status: 'pending' as const
      };
      
      setReports(prev => [newReport, ...prev]);
      alert('Soru raporunuz alındı. En kısa sürede incelenecektir.');
    } catch (error) {
      console.error('Error reporting question:', error);
      alert('Rapor gönderilirken bir hata oluştu.');
    }
  };

  const handleAddNote = async (note: Note) => {
    if (!userProfile) return;
    
    try {
      const { data, error } = await supabase
        .from('notes')
        .insert([{
          user_id: userProfile.id,
          title: note.title,
          content: note.content,
          color: note.color
        }] as any)
        .select()
        .single();

      if (error || !data) throw error || new Error('No data returned');

      const dataTyped = data as any;

      const newNote: Note = {
        id: parseInt(dataTyped.id),
        title: dataTyped.title,
        content: dataTyped.content,
        date: dataTyped.created_at,
        color: dataTyped.color
      };
      
      setNotes(prev => [newNote, ...prev]);
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Not eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id.toString());

      if (error) throw error;

      setNotes(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Not silinirken bir hata oluştu.');
    }
  };

  const handleUpdateNote = async (updatedNote: Note) => {
    try {
      const { error } = await (supabase as any)
        .from('notes')
        .update({
          title: updatedNote.title,
          content: updatedNote.content,
          color: updatedNote.color,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedNote.id.toString());

      if (error) throw error;

      setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
    } catch (error) {
      console.error('Error updating note:', error);
      alert('Not güncellenirken bir hata oluştu.');
    }
  };

  const handleAddPracticeExam = async (title: string, difficulty: 'Kolay' | 'Orta' | 'Zor') => {
    try {
      const { data, error } = await supabase
        .from('practice_exams')
        .insert([{
          title,
          description: `Yönetici tarafından oluşturulan ${difficulty} seviye deneme sınavı.`,
          duration: 120,
          difficulty,
          question_count: 100
        }] as any)
        .select()
        .single();

      if (error || !data) throw error || new Error('No data returned');

      const dataTyped = data as any;

      const newExam: PracticeExam = {
        id: parseInt(dataTyped.id),
        title,
        description: dataTyped.description,
        duration: dataTyped.duration,
        difficulty: dataTyped.difficulty,
        questionCount: dataTyped.question_count,
        questions: [],
        isSolved: false
      };

      setPracticeExams(prev => [...prev, newExam]);
      
      // Duyuruyu Supabase'e kaydet
      try {
        const announcementTitle = `Yeni Deneme Sınavı Yayınlandı: ${title}`;
        const { data: announcementData, error: announcementError } = await supabase
          .from('announcements')
          .insert([{ 
            title: announcementTitle, 
            type: 'exam' 
          }] as any)
          .select()
          .single();

        if (!announcementError && announcementData) {
          const dataTyped = announcementData as any;
          const newAnnouncement: Announcement = {
            id: parseInt(dataTyped.id),
            title: announcementTitle,
            type: 'exam',
            date: dataTyped.created_at
          };
          setAnnouncements(prev => [newAnnouncement, ...prev]);
        }
      } catch (announcementError) {
        console.error('⚠️ Could not create announcement:', announcementError);
      }
    } catch (error) {
      console.error('Error adding practice exam:', error);
      alert('Deneme sınavı eklenirken bir hata oluştu.');
    }
  };

  const handleDeletePracticeExam = async (id: number) => {
    try {
      const { error } = await supabase
        .from('practice_exams')
        .delete()
        .eq('id', id.toString());

      if (error) throw error;

      setPracticeExams(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting practice exam:', error);
      alert('Deneme sınavı silinirken bir hata oluştu.');
    }
  };

  const handleUpdatePracticeExam = async (updatedExam: PracticeExam) => {
    try {
      console.log('🔄 Updating practice exam:', updatedExam);
      
      // 1. Sınav bilgilerini güncelle
      const { error: examError } = await (supabase as any)
        .from('practice_exams')
        .update({
          title: updatedExam.title,
          description: updatedExam.description,
          duration: updatedExam.duration,
          difficulty: updatedExam.difficulty,
          question_count: updatedExam.questions?.length || 0,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedExam.id.toString());

      if (examError) {
        console.error('❌ Exam update error:', examError);
        throw examError;
      }

      // 2. Soruları güncelle
      if (updatedExam.questions && updatedExam.questions.length > 0) {
        console.log('🔄 Updating questions for exam:', updatedExam.id, 'Count:', updatedExam.questions.length);
        
        // Önce bu sınava ait tüm soruları sil
        const { error: deleteError } = await supabase
          .from('practice_exam_questions')
          .delete()
          .eq('exam_id', updatedExam.id.toString());

        if (deleteError) {
          console.error('❌ Delete old questions error:', deleteError);
        }

        // Yeni soruları ekle
        const questionsToInsert = updatedExam.questions.map((q: any) => ({
          exam_id: parseInt(updatedExam.id.toString()),
          text: q.text,
          options: JSON.stringify(q.options),
          correct_answer: q.correctAnswer,
          explanation: q.explanation || ''
        }));

        console.log('📝 Inserting questions:', questionsToInsert.length);

        const { data: insertedQuestions, error: questionsError } = await supabase
          .from('practice_exam_questions')
          .insert(questionsToInsert as any)
          .select();

        if (questionsError) {
          console.error('❌ Questions insert error:', questionsError);
          alert('Sorular kaydedilirken hata: ' + questionsError.message);
        } else {
          console.log('✅ Questions inserted:', insertedQuestions?.length);
        }
      }

      setPracticeExams(prev => prev.map(e => e.id === updatedExam.id ? updatedExam : e));
      
      // Practice exams'i yeniden yükle
      if (typeof loadSubjects === 'function') {
        await loadSubjects();
      }
      
      alert('Sınav güncellendi.');
      console.log('✅ Practice exam updated successfully');
    } catch (error) {
      console.error('❌ Error updating practice exam:', error);
      alert('Sınav güncellenirken bir hata oluştu.');
    }
  };

  const handleAddEvent = async (event: CalendarEvent) => {
    if (!userProfile) return;
    
    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert([{
          created_by: userProfile.id, // Supabase'de created_by
          title: event.title,
          event_date: event.date, // Supabase'de event_date
          event_time: event.time, // Supabase'de event_time
          type: event.type,
          description: event.description,
          is_active: true
        }] as any)
        .select()
        .single();

      if (error || !data) throw error || new Error('No data returned');

      const dataTyped = data as any;

      const newEvent: CalendarEvent = {
        id: parseInt(dataTyped.id),
        title: dataTyped.title,
        date: dataTyped.event_date, // Supabase'den event_date
        time: dataTyped.event_time || dataTyped.time,
        type: dataTyped.type,
        description: dataTyped.description || undefined
      };

      setEvents(prev => [...prev, newEvent]);
      
      if (event.type === EventType.EXAM && userRole === 'admin') {
        // Duyuruyu Supabase'e kaydet
        try {
          const announcementTitle = `Yeni Sınav Tarihi: ${event.title} (${new Date(event.date).toLocaleDateString('tr-TR')})`;
          const { data: announcementData, error: announcementError } = await supabase
            .from('announcements')
            .insert([{ 
              title: announcementTitle, 
              type: 'exam' 
            }] as any)
            .select()
            .single();

          if (!announcementError && announcementData) {
            const dataTyped = announcementData as any;
            const newAnnouncement: Announcement = {
              id: parseInt(dataTyped.id),
              title: announcementTitle,
              type: 'exam',
              date: dataTyped.created_at
            };
            setAnnouncements(prev => [newAnnouncement, ...prev]);
          }
        } catch (announcementError) {
          console.error('⚠️ Could not create announcement:', announcementError);
        }
      }
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Etkinlik eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', id.toString());

      if (error) throw error;

      setEvents(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Etkinlik silinirken bir hata oluştu.');
    }
  };

  const handleSendMessage = async (receiverId: string, content: string) => {
    if (!userProfile) return;
    
    try {
      console.log('📤 Sending message:', { from: userProfile.id, to: receiverId, content });
      
      // Eğer receiverId "admin" ise, gerçek admin UUID'sini bul
      let actualReceiverId = receiverId;
      if (receiverId === 'admin') {
        console.log('🔍 Looking for admin user...');
        const { data: adminUser, error: adminError } = await supabase
          .from('users')
          .select('id')
          .eq('role', 'admin')
          .limit(1)
          .single();
        
        if (adminError || !adminUser) {
          console.error('❌ Admin user not found:', adminError);
          throw new Error('Admin kullanıcısı bulunamadı. Lütfen yöneticiyle iletişime geçin.');
        }
        
        actualReceiverId = (adminUser as any).id;
        console.log('✅ Admin found:', actualReceiverId);
      }
      
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          sender_id: userProfile.id,
          receiver_id: actualReceiverId,
          content,
          is_read: false
        }] as any)
        .select()
        .single();

      if (error) {
        console.error('❌ Message send error:', error);
        throw error;
      }

      if (!data) {
        throw new Error('No data returned');
      }

      const dataTyped = data as any;

      const newMessage = {
        id: dataTyped.id, // ID'yi olduğu gibi kullan
        senderId: dataTyped.sender_id,
        receiverId: dataTyped.receiver_id,
        content: dataTyped.content,
        timestamp: dataTyped.created_at || new Date().toISOString(),
        isRead: dataTyped.is_read || false
      };
      
      console.log('✅ Message sent successfully:', newMessage);
      setMessages(prev => [...prev, newMessage]);
      // Mesaj başarıyla gönderildi - alert gereksiz
    } catch (error) {
      console.error('❌ Error sending message:', error);
      const errorMsg = (error as any)?.message || 'Bilinmeyen hata';
      alert(`Mesaj gönderilirken bir hata oluştu: ${errorMsg}`);
    }
  };

  const handleOpenChat = (userId: string) => {
    setSelectedChatUser(userId);
    setView(ViewState.MESSAGES);
  };

  const handleTopicComplete = async (topicId: string, subjectId: string) => {
    if (!userProfile) return;

    try {
      console.log('✅ Marking topic as completed:', { topicId, subjectId });
      
      const { data, error } = await supabase
        .from('topic_progress')
        .upsert({
          user_id: userProfile.id,
          topic_id: topicId,
          subject_id: subjectId,
          is_completed: true,
          completed_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,topic_id'
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Topic completion error:', error);
        throw error;
      }

      console.log('✅ Topic marked as completed');
      
      // İstatistikleri yeniden yükle
      if (typeof loadUserStats === 'function') {
        loadUserStats();
      }
      
      // Subjects'i yeniden yükle (progress güncellemesi için)
      if (typeof loadSubjects === 'function') {
        loadSubjects();
      }
      
      // Konu tamamlandı - sessizce kaydet
    } catch (error) {
      console.error('❌ Error completing topic:', error);
      alert('Konu tamamlanırken bir sorun oluştu.');
    }
  };

  const handleQuizComplete = async (result: {
    subjectId: string;
    testId?: number;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    scorePercentage: number;
    durationMinutes: number;
  }) => {
    if (!userProfile) return;

    try {
      console.log('💾 Saving quiz result:', result);
      
      const { data, error } = await supabase
        .from('quiz_results')
        .insert([{
          user_id: userProfile.id,
          subject_id: result.subjectId,
          test_id: result.testId || null,
          total_questions: result.totalQuestions,
          correct_answers: result.correctAnswers,
          wrong_answers: result.wrongAnswers,
          score_percentage: result.scorePercentage,
          duration_minutes: result.durationMinutes
        }] as any)
        .select()
        .single();

      if (error) {
        console.error('❌ Quiz result save error:', error);
        throw error;
      }

      console.log('✅ Quiz result saved successfully');
      
      // İstatistikleri yeniden yükle
      if (typeof loadUserStats === 'function') {
        loadUserStats();
      }
    } catch (error) {
      console.error('❌ Error saving quiz result:', error);
      // Hata olsa bile sessizce devam et - kullanıcı quiz'i tamamladı
    }
  };

  const handleAddTest = async (subjectId: string, test: any) => {
    try {
      console.log('➕ Adding test:', { subjectId, test });
      
      // Supabase'e kaydet
      const { data, error } = await supabase
        .from('subject_tests')
        .insert([{
          subject_id: subjectId,
          title: test.title,
          description: test.description,
          difficulty: test.difficulty,
          question_count: 0
        }] as any)
        .select()
        .single();

      if (error) {
        console.error('❌ Test add error:', error);
        // Supabase hatası olsa bile local state'i güncelle
      }

      const newTest = {
        ...test,
        id: data ? parseInt((data as any).id) : Date.now(),
        questionCount: 0,
        questions: []
      };

      console.log('✅ Test added:', newTest);

      setSubjects(prev => prev.map(subject => {
        if (subject.id === subjectId) {
          return {
            ...subject,
            tests: [...(subject.tests || []), newTest]
          };
        }
        return subject;
      }));

      // Subjects'i yeniden yükle (UI'ı güncelle)
      if (typeof loadSubjects === 'function') {
        await loadSubjects();
      }

      alert('Test başarıyla eklendi!');
    } catch (error) {
      console.error('❌ Error adding test:', error);
      alert('Test eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteTest = async (subjectId: string, testId: number) => {
    if (!confirm('Bu testi silmek istediğinizden emin misiniz?')) return;
    
    try {
      console.log('🗑️ Deleting test:', { subjectId, testId });
      
      // Supabase'den sil
      const { error } = await supabase
        .from('subject_tests')
        .delete()
        .eq('id', testId.toString());

      if (error) {
        console.error('❌ Test delete error:', error);
      }

      setSubjects(prev => prev.map(subject => {
        if (subject.id === subjectId) {
          return {
            ...subject,
            tests: (subject.tests || []).filter(t => t.id !== testId)
          };
        }
        return subject;
      }));

      // Subjects'i yeniden yükle (UI'ı güncelle)
      if (typeof loadSubjects === 'function') {
        await loadSubjects();
      }

      console.log('✅ Test deleted');
    } catch (error) {
      console.error('❌ Error deleting test:', error);
      alert('Test silinirken bir hata oluştu.');
    }
  };

  const handleUpdateTest = async (updatedTest: any) => {
    try {
      console.log('🔄 Updating test:', updatedTest);
      
      // Supabase'de güncelle
      const { error: testError } = await supabase
        .from('subject_tests')
        .update({
          title: updatedTest.title,
          description: updatedTest.description,
          difficulty: updatedTest.difficulty,
          question_count: updatedTest.questionCount,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedTest.id.toString());

      if (testError) {
        console.error('❌ Test update error:', testError);
      }

      // Soruları güncelle
      if (updatedTest.questions && updatedTest.questions.length > 0) {
        console.log('🔄 Updating questions for test:', updatedTest.id, 'Count:', updatedTest.questions.length);
        
        // Önce bu teste ait tüm soruları sil
        const { error: deleteError } = await supabase
          .from('questions')
          .delete()
          .eq('test_id', updatedTest.id.toString());

        if (deleteError) {
          console.error('❌ Delete old questions error:', deleteError);
        }

        // Yeni soruları ekle
        const questionsToInsert = updatedTest.questions.map((q: any) => ({
          subject_id: q.subjectId,
          test_id: parseInt(updatedTest.id), // BIGINT olarak kaydet
          text: q.text,
          options: JSON.stringify(q.options),
          correct_answer: q.correctAnswer,
          explanation: q.explanation || ''
        }));

        console.log('📝 Inserting questions:', questionsToInsert);

        const { data: insertedQuestions, error: questionsError } = await supabase
          .from('questions')
          .insert(questionsToInsert as any)
          .select();

        if (questionsError) {
          console.error('❌ Questions insert error:', questionsError);
          alert('Sorular kaydedilirken hata: ' + questionsError.message);
        } else {
          console.log('✅ Questions inserted:', insertedQuestions?.length);
        }
      }

      // Local state'i güncelle
      setSubjects(prev => prev.map(subject => {
        if (subject.tests) {
          return {
            ...subject,
            tests: subject.tests.map(test => 
              test.id === updatedTest.id ? updatedTest : test
            )
          };
        }
        return subject;
      }));

      // Subjects'i yeniden yükle
      if (typeof loadSubjects === 'function') {
        await loadSubjects();
      }

      console.log('✅ Test updated successfully');
    } catch (error) {
      console.error('❌ Error updating test:', error);
      alert('Test güncellenirken bir hata oluştu.');
    }
  };

  return {
    handleLogin,
    handleRegister,
    handleLogout,
    handleUpdateSubject,
    handleAddAnnouncement,
    handleDeleteAnnouncement,
    handleReportQuestion,
    handleAddNote,
    handleDeleteNote,
    handleUpdateNote,
    handleAddPracticeExam,
    handleDeletePracticeExam,
    handleUpdatePracticeExam,
    handleAddEvent,
    handleDeleteEvent,
    handleSendMessage,
    handleOpenChat,
    handleQuizComplete,
    handleTopicComplete,
    handleAddTest,
    handleDeleteTest,
    handleUpdateTest
  };
};


