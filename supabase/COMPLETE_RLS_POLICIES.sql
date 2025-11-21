-- ============================================
-- COMPLETE RLS POLICIES
-- Tüm tablolar için güvenlik politikaları
-- ============================================
-- Bu script tüm mevcut politikaları siler ve
-- yeniden oluşturur. Güvenli ve tutarlı erişim sağlar.
-- ============================================

-- 1. USERS TABLOSU
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "Users can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can manage all users" ON public.users;

-- Yeni politikalar
CREATE POLICY "Users can view all users" ON public.users
    FOR SELECT 
    TO authenticated
    USING (true);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE 
    TO authenticated
    USING (id = auth.uid());

CREATE POLICY "Admins can manage all users" ON public.users
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 2. SUBJECTS TABLOSU
-- ============================================
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view subjects" ON public.subjects;
DROP POLICY IF EXISTS "subjects_read_all" ON public.subjects;
DROP POLICY IF EXISTS "subjects_admin_write" ON public.subjects;
DROP POLICY IF EXISTS "Only admins can manage subjects" ON public.subjects;

-- Yeni politikalar
CREATE POLICY "Everyone can view subjects" ON public.subjects
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can manage subjects" ON public.subjects
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 3. TOPICS TABLOSU
-- ============================================
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view topics" ON public.topics;
DROP POLICY IF EXISTS "topics_read_all" ON public.topics;
DROP POLICY IF EXISTS "topics_admin_write" ON public.topics;
DROP POLICY IF EXISTS "Only admins can manage topics" ON public.topics;

-- Yeni politikalar
CREATE POLICY "Everyone can view topics" ON public.topics
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can manage topics" ON public.topics
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 4. QUESTIONS TABLOSU
-- ============================================
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view active questions" ON public.questions;
DROP POLICY IF EXISTS "questions_read_all" ON public.questions;
DROP POLICY IF EXISTS "questions_admin_write" ON public.questions;
DROP POLICY IF EXISTS "Admins can manage all questions" ON public.questions;

-- Yeni politikalar
CREATE POLICY "Everyone can view questions" ON public.questions
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can manage questions" ON public.questions
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 5. ANNOUNCEMENTS TABLOSU
-- ============================================
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view announcements" ON public.announcements;
DROP POLICY IF EXISTS "announcements_read_all" ON public.announcements;
DROP POLICY IF EXISTS "announcements_admin_write" ON public.announcements;
DROP POLICY IF EXISTS "Only admins can manage announcements" ON public.announcements;

-- Yeni politikalar
CREATE POLICY "Everyone can view announcements" ON public.announcements
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can manage announcements" ON public.announcements
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 6. CALENDAR_EVENTS TABLOSU
-- ============================================
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view events" ON public.calendar_events;
DROP POLICY IF EXISTS "calendar_events_read_all" ON public.calendar_events;
DROP POLICY IF EXISTS "calendar_events_admin_write" ON public.calendar_events;
DROP POLICY IF EXISTS "calendar_events_user_own" ON public.calendar_events;
DROP POLICY IF EXISTS "Users can view own events" ON public.calendar_events;
DROP POLICY IF EXISTS "Users can manage own events" ON public.calendar_events;

-- Yeni politikalar
CREATE POLICY "Everyone can view active events" ON public.calendar_events
    FOR SELECT 
    TO authenticated, anon
    USING (is_active = true);

CREATE POLICY "Users can manage own events" ON public.calendar_events
    FOR ALL 
    TO authenticated
    USING (created_by = auth.uid());

CREATE POLICY "Admins can manage all events" ON public.calendar_events
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 7. PRACTICE_EXAMS TABLOSU
-- ============================================
ALTER TABLE public.practice_exams ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "All users can view practice exams" ON public.practice_exams;
DROP POLICY IF EXISTS "practice_exams_read_all" ON public.practice_exams;
DROP POLICY IF EXISTS "practice_exams_admin_write" ON public.practice_exams;
DROP POLICY IF EXISTS "Admins can manage practice exams" ON public.practice_exams;

-- Yeni politikalar
CREATE POLICY "Everyone can view practice exams" ON public.practice_exams
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can manage practice exams" ON public.practice_exams
    FOR ALL 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 8. NOTES TABLOSU
-- ============================================
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "Users can view own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can manage own notes" ON public.notes;

-- Yeni politikalar
CREATE POLICY "Users can view own notes" ON public.notes
    FOR SELECT 
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can manage own notes" ON public.notes
    FOR ALL 
    TO authenticated
    USING (user_id = auth.uid());

-- 9. QUIZ_RESULTS TABLOSU
-- ============================================
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "Users can view own results" ON public.quiz_results;
DROP POLICY IF EXISTS "Admins can view all results" ON public.quiz_results;
DROP POLICY IF EXISTS "Users can create own results" ON public.quiz_results;

-- Yeni politikalar
CREATE POLICY "Users can view own results" ON public.quiz_results
    FOR SELECT 
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Admins can view all results" ON public.quiz_results
    FOR SELECT 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create own results" ON public.quiz_results
    FOR INSERT 
    TO authenticated
    WITH CHECK (user_id = auth.uid());

-- 10. QUESTION_REPORTS TABLOSU
-- ============================================
ALTER TABLE public.question_reports ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "Users can view own reports" ON public.question_reports;
DROP POLICY IF EXISTS "Admins can manage all reports" ON public.question_reports;
DROP POLICY IF EXISTS "Users can create reports" ON public.question_reports;

-- Yeni politikalar
CREATE POLICY "Users can view own reports" ON public.question_reports
    FOR SELECT 
    TO authenticated
    USING (reporter_id = auth.uid());

CREATE POLICY "Admins can view all reports" ON public.question_reports
    FOR SELECT 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create reports" ON public.question_reports
    FOR INSERT 
    TO authenticated
    WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Admins can update reports" ON public.question_reports
    FOR UPDATE 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 11. MESSAGES TABLOSU
-- ============================================
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Eski politikaları temizle
DROP POLICY IF EXISTS "Users can view own messages" ON public.messages;
DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Admins can view all messages" ON public.messages;

-- Yeni politikalar
CREATE POLICY "Users can view own messages" ON public.messages
    FOR SELECT 
    TO authenticated
    USING (
        sender_id = auth.uid() OR receiver_id = auth.uid()
    );

CREATE POLICY "Users can send messages" ON public.messages
    FOR INSERT 
    TO authenticated
    WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Admins can view all messages" ON public.messages
    FOR SELECT 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Schema Cache Yenile
-- ============================================
NOTIFY pgrst, 'reload schema';

-- Başarı Mesajı
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ TÜM RLS POLİTİKALARI GÜNCELLENDİ!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Güncellenen tablolar:';
    RAISE NOTICE '✅ users - Kullanıcılar kendi profillerini görebilir/güncelleyebilir';
    RAISE NOTICE '✅ subjects - Herkes görebilir, admin yönetebilir';
    RAISE NOTICE '✅ topics - Herkes görebilir, admin yönetebilir';
    RAISE NOTICE '✅ questions - Herkes görebilir, admin yönetebilir';
    RAISE NOTICE '✅ announcements - Herkes görebilir, admin yönetebilir';
    RAISE NOTICE '✅ calendar_events - Herkes görebilir, kullanıcılar kendi etkinliklerini yönetebilir';
    RAISE NOTICE '✅ practice_exams - Herkes görebilir, admin yönetebilir';
    RAISE NOTICE '✅ notes - Kullanıcılar sadece kendi notlarını görebilir/yönetebilir';
    RAISE NOTICE '✅ quiz_results - Kullanıcılar kendi sonuçlarını görebilir';
    RAISE NOTICE '✅ question_reports - Kullanıcılar rapor oluşturabilir, admin yönetebilir';
    RAISE NOTICE '✅ messages - Kullanıcılar kendi mesajlarını görebilir';
    RAISE NOTICE '========================================';
    RAISE NOTICE '🔒 Güvenlik: Tüm tablolar RLS koruması altında';
    RAISE NOTICE '========================================';
END $$;
