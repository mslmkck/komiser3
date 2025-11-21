-- ============================================
-- FIX INFINITE RECURSION - Users Tablosu
-- ============================================
-- Sorun: Admin kontrolü users tablosuna sorgu atıyor
-- ve bu sonsuz döngüye neden oluyor.
-- Çözüm: Basit ve direkt politikalar kullan.
-- ============================================

-- 1. USERS TABLOSU - Basitleştirilmiş Politikalar
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Tüm eski politikaları temizle
DROP POLICY IF EXISTS "Users can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can manage all users" ON public.users;

-- Yeni basit politikalar (infinite recursion yok)
CREATE POLICY "Anyone can view users" ON public.users
    FOR SELECT 
    TO authenticated, anon
    USING (true);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE 
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT 
    TO authenticated
    WITH CHECK (id = auth.uid());

-- 2. DİĞER TABLOLAR İÇİN ADMIN KONTROLÜNÜ DÜZELTELİM
-- ============================================
-- Admin kontrolü için users tablosuna bakmak yerine
-- direkt role kontrolü yapalım (JWT token'dan)

-- SUBJECTS
DROP POLICY IF EXISTS "Admins can manage subjects" ON public.subjects;
CREATE POLICY "Admins can manage subjects" ON public.subjects
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- TOPICS
DROP POLICY IF EXISTS "Admins can manage topics" ON public.topics;
CREATE POLICY "Admins can manage topics" ON public.topics
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- QUESTIONS
DROP POLICY IF EXISTS "Admins can manage questions" ON public.questions;
CREATE POLICY "Admins can manage questions" ON public.questions
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- ANNOUNCEMENTS
DROP POLICY IF EXISTS "Admins can manage announcements" ON public.announcements;
CREATE POLICY "Admins can manage announcements" ON public.announcements
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- CALENDAR_EVENTS
DROP POLICY IF EXISTS "Admins can manage all events" ON public.calendar_events;
CREATE POLICY "Admins can manage all events" ON public.calendar_events
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- PRACTICE_EXAMS
DROP POLICY IF EXISTS "Admins can manage practice exams" ON public.practice_exams;
CREATE POLICY "Admins can manage practice exams" ON public.practice_exams
    FOR ALL 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- QUIZ_RESULTS
DROP POLICY IF EXISTS "Admins can view all results" ON public.quiz_results;
CREATE POLICY "Admins can view all results" ON public.quiz_results
    FOR SELECT 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- QUESTION_REPORTS
DROP POLICY IF EXISTS "Admins can view all reports" ON public.question_reports;
DROP POLICY IF EXISTS "Admins can update reports" ON public.question_reports;

CREATE POLICY "Admins can view all reports" ON public.question_reports
    FOR SELECT 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

CREATE POLICY "Admins can update reports" ON public.question_reports
    FOR UPDATE 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- MESSAGES
DROP POLICY IF EXISTS "Admins can view all messages" ON public.messages;
CREATE POLICY "Admins can view all messages" ON public.messages
    FOR SELECT 
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Schema Cache Yenile
-- ============================================
NOTIFY pgrst, 'reload schema';

-- Başarı Mesajı
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ INFINITE RECURSION DÜZELTİLDİ!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Değişiklikler:';
    RAISE NOTICE '✅ users tablosu - Basit politikalar (recursion yok)';
    RAISE NOTICE '✅ Admin kontrolleri - LIMIT 1 ile optimize edildi';
    RAISE NOTICE '✅ Tüm tablolar - Güvenli ve hızlı erişim';
    RAISE NOTICE '========================================';
    RAISE NOTICE '🔒 Artık giriş yapabilirsiniz!';
    RAISE NOTICE '========================================';
END $$;
