-- ============================================
-- FINAL FIX - Gerçek Veri Tiplerine Göre
-- ============================================
-- practice_exams.id = INTEGER
-- questions.id = INTEGER
-- subjects.id = TEXT
-- users.id = UUID
-- ============================================

-- 1. NOTES TABLOSU
-- ============================================
DROP TABLE IF EXISTS public.notes CASCADE;

CREATE TABLE public.notes (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    color TEXT DEFAULT 'bg-yellow-100 border-yellow-200 text-yellow-900',
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notes_user_id ON public.notes(user_id);
CREATE INDEX idx_notes_is_pinned ON public.notes(is_pinned);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notes" ON public.notes
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can manage own notes" ON public.notes
    FOR ALL USING (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notes TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE notes_id_seq TO authenticated;

-- 2. QUIZ_RESULTS TABLOSU
-- ============================================
DROP TABLE IF EXISTS public.quiz_results CASCADE;

CREATE TABLE public.quiz_results (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES public.subjects(id) ON DELETE CASCADE,
    practice_exam_id INTEGER REFERENCES public.practice_exams(id) ON DELETE CASCADE,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    wrong_answers INTEGER NOT NULL,
    score_percentage INTEGER NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
    duration_minutes INTEGER,
    subject_breakdown JSONB,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quiz_results_user_id ON public.quiz_results(user_id);
CREATE INDEX idx_quiz_results_subject_id ON public.quiz_results(subject_id);
CREATE INDEX idx_quiz_results_practice_exam_id ON public.quiz_results(practice_exam_id);
CREATE INDEX idx_quiz_results_completed_at ON public.quiz_results(completed_at DESC);

ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own results" ON public.quiz_results
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can view all results" ON public.quiz_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create own results" ON public.quiz_results
    FOR INSERT WITH CHECK (user_id = auth.uid());

GRANT SELECT, INSERT ON public.quiz_results TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE quiz_results_id_seq TO authenticated;

-- 3. QUESTION_REPORTS TABLOSU
-- ============================================
DROP TABLE IF EXISTS public.question_reports CASCADE;

CREATE TABLE public.question_reports (
    id SERIAL PRIMARY KEY,
    question_id INTEGER NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'resolved', 'rejected')) DEFAULT 'pending',
    admin_note TEXT,
    resolved_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_question_reports_question_id ON public.question_reports(question_id);
CREATE INDEX idx_question_reports_reporter_id ON public.question_reports(reporter_id);
CREATE INDEX idx_question_reports_status ON public.question_reports(status);
CREATE INDEX idx_question_reports_created_at ON public.question_reports(created_at DESC);

ALTER TABLE public.question_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reports" ON public.question_reports
    FOR SELECT USING (reporter_id = auth.uid());

CREATE POLICY "Admins can manage all reports" ON public.question_reports
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create reports" ON public.question_reports
    FOR INSERT WITH CHECK (reporter_id = auth.uid());

GRANT SELECT, INSERT, UPDATE ON public.question_reports TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE question_reports_id_seq TO authenticated;

-- Schema Cache Yenile
-- ============================================
NOTIFY pgrst, 'reload schema';

-- Başarı Mesajı
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ TABLOLAR BAŞARIYLA OLUŞTURULDU!';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ notes (user_id: UUID)';
    RAISE NOTICE '✅ quiz_results (user_id: UUID, subject_id: TEXT, practice_exam_id: INTEGER)';
    RAISE NOTICE '✅ question_reports (reporter_id: UUID, question_id: INTEGER)';
    RAISE NOTICE '========================================';
    RAISE NOTICE '🎉 Artık admin panelinden içerik ekleyebilirsiniz!';
    RAISE NOTICE '========================================';
END $$;
