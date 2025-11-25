import { supabase } from '../lib/supabase';
import {
  Subject,
  ViewState,
  PracticeExam,
  CalendarEvent,
  EventType,
  Announcement,
  UserRole,
  Message
} from '../types';

export const useAppHandlers = (
  state: any,
  setters: any,
  loaders: any
) => {
  const {
    userProfile,
    userRole,
    subjects,
    practiceExams,
    events,
    announcements,
    messages
  } = state;

  const {
    setSubjects,
    setPracticeExams,
    setEvents,
    setAnnouncements,
    setMessages,
    setView,
    setSelectedChatUser
  } = setters;

  const {
    loadSubjects,
    loadUserStats,
    loadMessages
  } = loaders;

  // --- AUTH HANDLERS ---
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const handleLogin = async (email: string, pass: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) throw error;
    window.location.reload();
  };

  const handleRegister = async (name: string, email: string, pass: string, role: string = 'student') => {
    const { error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { name, role } }
    });
    if (error) throw error;
    alert('Kayıt başarılı! Lütfen giriş yapın.');
  };

  // --- ANNOUNCEMENT HANDLERS ---
  const handleAddAnnouncement = async (title: string, type: 'exam' | 'system' | 'content') => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .insert([{ title, type }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newAnnouncement: Announcement = {
          id: data.id,
          title: data.title,
          type: data.type,
          date: data.created_at
        };
        setAnnouncements((prev: Announcement[]) => [newAnnouncement, ...prev]);
      }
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
        .eq('id', id);

      if (error) throw error;

      setAnnouncements((prev: Announcement[]) => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Duyuru silinirken bir hata oluştu.');
    }
  };

  // --- PRACTICE EXAM HANDLERS ---
  const handleAddPracticeExam = async (exam: Omit<PracticeExam, 'id'>) => {
    try {
      // 1. Sınavı kaydet
      const { data: examData, error: examError } = await supabase
        .from('practice_exams')
        .insert([{
          title: exam.title,
          description: exam.description,
          duration: exam.duration,
          difficulty: exam.difficulty,
          question_count: exam.questions?.length || 0
        }])
        .select()
        .single();

      if (examError) throw examError;

      // 2. Soruları kaydet
      if (exam.questions && exam.questions.length > 0) {
        const questionsToInsert = exam.questions.map((q: any) => ({
          exam_id: examData.id,
          text: q.text,
          options: JSON.stringify(q.options),
          correct_answer: q.correctAnswer,
          explanation: q.explanation || ''
        }));

        const { error: questionsError } = await supabase
          .from('practice_exam_questions')
          .insert(questionsToInsert);

        if (questionsError) throw questionsError;
      }

      // Listeyi güncelle
      if (loadSubjects) await loadSubjects();

      alert('Deneme sınavı başarıyla eklendi.');
    } catch (error) {
      console.error('Error adding practice exam:', error);
      alert('Deneme sınavı eklenirken bir hata oluştu.');
    }
  };

  const handleDeletePracticeExam = async (id: number) => {
    if (!confirm('Bu deneme sınavını silmek istediğinizden emin misiniz?')) return;

    try {
      const { error } = await supabase
        .from('practice_exams')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setPracticeExams((prev: PracticeExam[]) => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting practice exam:', error);
      alert('Deneme sınavı silinirken bir hata oluştu.');
    }
  };

  const handleUpdatePracticeExam = async (updatedExam: PracticeExam) => {
    try {
      // 1. Sınav bilgilerini güncelle
      const { error: examError } = await supabase
        .from('practice_exams')
        .update({
          title: updatedExam.title,
          description: updatedExam.description,
          duration: updatedExam.duration,
          difficulty: updatedExam.difficulty,
          question_count: updatedExam.questions?.length || 0,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedExam.id);

      if (examError) throw examError;

      // 2. Soruları güncelle (Sil ve yeniden ekle yöntemi)
      if (updatedExam.questions) {
        // Eski soruları sil
        await supabase
          .from('practice_exam_questions')
          .delete()
          .eq('exam_id', updatedExam.id);

        // Yeni soruları ekle
        if (updatedExam.questions.length > 0) {
          const questionsToInsert = updatedExam.questions.map((q: any) => ({
            exam_id: updatedExam.id,
            text: q.text,
            options: JSON.stringify(q.options),
            correct_answer: q.correctAnswer,
            explanation: q.explanation || ''
          }));

          const { error: questionsError } = await supabase
            .from('practice_exam_questions')
            .insert(questionsToInsert);

          if (questionsError) throw questionsError;
        }
      }

      setPracticeExams((prev: PracticeExam[]) => prev.map(e => e.id === updatedExam.id ? updatedExam : e));
      if (loadSubjects) await loadSubjects();

      alert('Sınav güncellendi.');
    } catch (error) {
      console.error('Error updating practice exam:', error);
      alert('Sınav güncellenirken bir hata oluştu.');
    }
  };

  // --- CALENDAR HANDLERS ---
  const handleAddEvent = async (event: CalendarEvent) => {
    if (!userProfile) return;

    try {
      const { data, error } = await supabase
        .from('calendar_events')
        .insert([{
          created_by: userProfile.id,
          title: event.title,
          event_date: event.date,
          event_time: event.time,
          type: event.type,
          description: event.description,
          is_active: true
        }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newEvent: CalendarEvent = {
          id: data.id,
          title: data.title,
          date: data.event_date,
          time: data.event_time,
          type: data.type,
          description: data.description
        };
        setEvents((prev: CalendarEvent[]) => [...prev, newEvent]);

        // Eğer sınav ise duyuru ekle (sadece admin)
        if (event.type === EventType.EXAM && userRole === 'admin') {
          const announcementTitle = `Yeni Sınav Tarihi: ${event.title} (${new Date(event.date).toLocaleDateString('tr-TR')})`;
          await handleAddAnnouncement(announcementTitle, 'exam');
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
        .eq('id', id);

      if (error) throw error;

      setEvents((prev: CalendarEvent[]) => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Etkinlik silinirken bir hata oluştu.');
    }
  };

  // --- MESSAGING HANDLERS ---
  const handleSendMessage = async (receiverId: string, content: string, subject: string) => {
    if (!userProfile) return;

    try {
      // Eğer receiverId "admin" ise, gerçek admin UUID'sini bul
      let actualReceiverId = receiverId;
      if (receiverId === 'admin') {
        const { data: adminUser, error: adminError } = await supabase
          .from('users')
          .select('id')
          .eq('role', 'admin')
          .limit(1)
          .maybeSingle();

        if (adminError || !adminUser) {
          throw new Error('Sistemde yönetici bulunamadı.');
        }
        actualReceiverId = adminUser.id;
      }

      // Mesajı gönder
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          sender_id: userProfile.id,
          receiver_id: actualReceiverId,
          message: content,
          subject: subject,
          status: 'unread'
        }])
        .select()
        .single();

      if (error) throw error;

      // Eğer Admin cevap veriyorsa, kullanıcının son mesajını "okundu" olarak işaretle
      if (userRole === 'admin') {
        await supabase
          .from('messages')
          .update({ status: 'read' })
          .eq('sender_id', actualReceiverId)
          .eq('receiver_id', userProfile.id)
          .eq('status', 'unread');
      }

      // Mesajları yeniden yükle
      if (loadMessages) await loadMessages();

    } catch (error) {
      console.error('Error sending message:', error);
      alert('Mesaj gönderilemedi.');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageId);

      if (error) throw error;

      // Listeyi güncelle
      if (loadMessages) await loadMessages();
    } catch (error) {
      console.error('Error deleting message:', error);
      alert('Mesaj silinemedi.');
    }
  };

  const handleMarkAsRead = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ status: 'read' })
        .eq('id', messageId);

      if (error) throw error;

      // Local state güncelle
      setMessages((prev: Message[]) => prev.map(m => m.id === messageId ? { ...m, isRead: true } : m));
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleOpenChat = (userId: string) => {
    setSelectedChatUser(userId);
    setView(ViewState.MESSAGES);
  };

  // --- PROGRESS & QUIZ HANDLERS ---
  const handleTopicComplete = async (topicId: string, subjectId: string) => {
    if (!userProfile) return;

    try {
      const { error } = await supabase
        .from('topic_progress')
        .upsert({
          user_id: userProfile.id,
          topic_id: topicId,
          subject_id: subjectId,
          is_completed: true,
          completed_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,topic_id'
        });

      if (error) throw error;

      if (loadUserStats) loadUserStats();
      if (loadSubjects) loadSubjects();
    } catch (error) {
      console.error('Error completing topic:', error);
    }
  };

  const handleQuizComplete = async (result: any) => {
    if (!userProfile) return;

    try {
      const { error } = await supabase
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
        }]);

      if (error) throw error;

      if (loadUserStats) loadUserStats();
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  // --- TEST MANAGEMENT HANDLERS ---
  const handleAddTest = async (subjectId: string, test: any) => {
    try {
      const { data, error } = await supabase
        .from('subject_tests')
        .insert([{
          subject_id: subjectId,
          title: test.title,
          description: test.description,
          difficulty: test.difficulty,
          question_count: 0
        }])
        .select()
        .single();

      if (error) throw error;

      if (loadSubjects) await loadSubjects();
      alert('Test başarıyla eklendi!');
    } catch (error) {
      console.error('Error adding test:', error);
      alert('Test eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteTest = async (subjectId: string, testId: number) => {
    if (!confirm('Bu testi silmek istediğinizden emin misiniz?')) return;

    try {
      const { error } = await supabase
        .from('subject_tests')
        .delete()
        .eq('id', testId);

      if (error) throw error;

      setSubjects((prev: Subject[]) => prev.map(subject => {
        if (subject.id === subjectId) {
          return {
            ...subject,
            tests: (subject.tests || []).filter(t => t.id !== testId)
          };
        }
        return subject;
      }));

      if (loadSubjects) await loadSubjects();
    } catch (error) {
      console.error('Error deleting test:', error);
      alert('Test silinirken bir hata oluştu.');
    }
  };

  const handleUpdateTest = async (subjectId: string, updatedTest: any) => {
    try {
      const { error } = await supabase
        .from('subject_tests')
        .update({
          title: updatedTest.title,
          description: updatedTest.description,
          difficulty: updatedTest.difficulty,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedTest.id);

      if (error) throw error;

      if (loadSubjects) await loadSubjects();
      alert('Test güncellendi.');
    } catch (error) {
      console.error('Error updating test:', error);
      alert('Test güncellenirken bir hata oluştu.');
    }
  };

  // --- QUESTION MANAGEMENT HANDLERS ---
  const handleAddQuestion = async (subjectId: string, testId: number | undefined, question: any) => {
    try {
      const { error } = await supabase
        .from('questions')
        .insert([{
          subject_id: subjectId,
          test_id: testId || null,
          text: question.text,
          options: JSON.stringify(question.options),
          correct_answer: question.correctAnswer,
          explanation: question.explanation
        }]);

      if (error) throw error;

      if (loadSubjects) await loadSubjects();
      alert('Soru başarıyla eklendi!');
    } catch (error) {
      console.error('Error adding question:', error);
      alert('Soru eklenirken bir hata oluştu.');
    }
  };

  const handleDeleteQuestion = async (subjectId: string, questionId: number) => {
    if (!confirm('Bu soruyu silmek istediğinizden emin misiniz?')) return;

    try {
      const { error } = await supabase
        .from('questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;

      if (loadSubjects) await loadSubjects();
    } catch (error) {
      console.error('Error deleting question:', error);
      alert('Soru silinirken bir hata oluştu.');
    }
  };

  // --- OTHER HANDLERS ---
  const handleUpdateSubject = async (subject: any) => {
    console.log('Update subject:', subject);
  };

  const handleReportQuestion = async (questionId: number, description: string) => {
    console.log('Report question:', questionId, description);
    alert('Bildiriminiz alındı.');
  };

  const handleAddNote = async (note: any) => { console.log('Add note', note); };
  const handleDeleteNote = async (id: number) => { console.log('Delete note', id); };
  const handleUpdateNote = async (note: any) => { console.log('Update note', note); };

  return {
    handleLogout,
    handleLogin,
    handleRegister,
    setView,
    handleAddAnnouncement,
    handleDeleteAnnouncement,
    handleAddPracticeExam,
    handleDeletePracticeExam,
    handleUpdatePracticeExam,
    handleAddEvent,
    handleDeleteEvent,
    handleSendMessage,
    handleDeleteMessage,
    handleMarkAsRead,
    handleOpenChat,
    handleTopicComplete,
    handleQuizComplete,
    handleAddTest,
    handleDeleteTest,
    handleUpdateTest,
    handleAddQuestion,
    handleDeleteQuestion,
    handleUpdateSubject,
    handleReportQuestion,
    handleAddNote,
    handleDeleteNote,
    handleUpdateNote
  };
};
