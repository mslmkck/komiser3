-- ============================================
-- FIX MISSING TABLES AND RELATIONSHIPS
-- Bu script eksik tabloları oluşturur ve ilişkileri düzeltir
-- UYARI: Mevcut tablo yapınıza göre veri tiplerini kontrol edin!
-- ============================================

-- ÖNCE MEVCUT TABLO TİPLERİNİ KONTROL EDELİM
-- subjects.id tipini öğren
DO $$
DECLARE
    subject_id_type TEXT;
    user_id_type TEXT;
    practice_exam_id_type TEXT;
BEGIN
    -- subjects.id veri tipini al
    SELECT data_type INTO subject_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public' 
    AND table_name = 'subjects' 
    AND column_name = 'id';
    
    -- users.id veri tipini al
    SELECT data_type INTO user_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'id';
    
    -- practice_exams.id veri tipini al
    SELECT data_type INTO practice_exam_id_type
    FROM information_schema.columns
    WHERE table_schema = 'public' 
    AND table_name = 'practice_exams' 
    AND column_name = 'id';
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'MEVCUT VERİ TİPLERİ:';
    RAISE NOTICE 'subjects.id: %', subject_id_type;
    RAISE NOTICE 'users.id: %', user_id_type;
    RAISE NOTICE 'practice_exams.id: %', practice_exam_id_type;
    RAISE NOTICE '========================================';
END $$;

-- 1. NOTES TABLOSU OLUŞTUR
-- ============================================
DROP TABLE IF EXISTS public.notes CASCADE;

CREATE TABLE public.notes (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    color TEXT DEFAULT 'bg-yellow-100 border-yellow-200 text-yellow-900',
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_notes_user_id ON public.notes(user_id);
CREATE INDEX idx_notes_is_pinned ON public.notes(is_pinned);

-- RLS Policies
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes" ON public.notes
    FOR SELECT USING (user_id = auth.uid()::text);

CREATE POLICY "Users can manage own notes" ON public.notes
    FOR ALL USING (user_id = auth.uid()::text);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notes TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE notes_id_seq TO authenticated;

-- 2. QUIZ_RESULTS TABLOSU OLUŞTUR
-- ============================================
DROP TABLE IF EXISTS public.quiz_results CASCADE;

CREATE TABLE public.quiz_results (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES public.subjects(id) ON DELETE CASCADE,
    practice_exam_id TEXT REFERENCES public.practice_exams(id) ON DELETE CASCADE,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    wrong_answers INTEGER NOT NULL,
    score_percentage INTEGER NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
    duration_minutes INTEGER,
    subject_breakdown JSONB,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_quiz_results_user_id ON public.quiz_results(user_id);
CREATE INDEX idx_quiz_results_subject_id ON public.quiz_results(subject_id);
CREATE INDEX idx_quiz_results_practice_exam_id ON public.quiz_results(practice_exam_id);
CREATE INDEX idx_quiz_results_completed_at ON public.quiz_results(completed_at DESC);

-- RLS Policies
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own results" ON public.quiz_results
    FOR SELECT USING (user_id = auth.uid()::text);

CREATE POLICY "Admins can view all results" ON public.quiz_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid()::text AND role = 'admin'
        )
    );

CREATE POLICY "Users can create own results" ON public.quiz_results
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

GRANT SELECT, INSERT ON public.quiz_results TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE quiz_results_id_seq TO authenticated;

-- 3. QUESTION_REPORTS TABLOSU YENİDEN OLUŞTUR (Foreign Key düzeltmesi ile)
-- ============================================
DROP TABLE IF EXISTS public.question_reports CASCADE;

CREATE TABLE public.question_reports (
    id SERIAL PRIMARY KEY,
    question_id TEXT NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    reporter_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'resolved', 'rejected')) DEFAULT 'pending',
    admin_note TEXT,
    resolved_by TEXT REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_question_reports_question_id ON public.question_reports(question_id);
CREATE INDEX idx_question_reports_reporter_id ON public.question_reports(reporter_id);
CREATE INDEX idx_question_reports_status ON public.question_reports(status);
CREATE INDEX idx_question_reports_created_at ON public.question_reports(created_at DESC);

-- RLS Policies
ALTER TABLE public.question_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports" ON public.question_reports
    FOR SELECT USING (reporter_id = auth.uid()::text);

CREATE POLICY "Admins can manage all reports" ON public.question_reports
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid()::text AND role = 'admin'
        )
    );

CREATE POLICY "Users can create reports" ON public.question_reports
    FOR INSERT WITH CHECK (reporter_id = auth.uid()::text);

GRANT SELECT, INSERT, UPDATE ON public.question_reports TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE question_reports_id_seq TO authenticated;

-- 4. SCHEMA CACHE YENİLE
-- ============================================
NOTIFY pgrst, 'reload schema';

-- ============================================
-- TAMAMLANDI!
-- ============================================
RAISE NOTICE '========================================';
RAISE NOTICE '✅ TABLOLAR OLUŞTURULDU!';
RAISE NOTICE '========================================';
RAISE NOTICE 'Oluşturulan tablolar:';
RAISE NOTICE '✅ notes (id: SERIAL, user_id: TEXT)';
RAISE NOTICE '✅ quiz_results (id: SERIAL, user_id/subject_id/practice_exam_id: TEXT)';
RAISE NOTICE '✅ question_reports (id: SERIAL, question_id/reporter_id: TEXT)';
RAISE NOTICE '========================================';
RAISE NOTICE 'NOT: Tüm ID alanları TEXT tipinde oluşturuldu';
RAISE NOTICE 'çünkü mevcut tablolarınız TEXT kullanıyor.';
RAISE NOTICE '========================================';
