-- Quiz sonuçları tablosu
CREATE TABLE public.quiz_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    practice_exam_id UUID REFERENCES public.practice_exams(id) ON DELETE CASCADE,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    wrong_answers INTEGER NOT NULL,
    score_percentage INTEGER NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
    duration_minutes INTEGER,
    subject_breakdown JSONB, -- {"Anayasa Hukuku": {"correct": 5, "total": 10}, ...}
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_quiz_results_user_id ON public.quiz_results(user_id);
CREATE INDEX idx_quiz_results_subject_id ON public.quiz_results(subject_id);
CREATE INDEX idx_quiz_results_practice_exam_id ON public.quiz_results(practice_exam_id);
CREATE INDEX idx_quiz_results_completed_at ON public.quiz_results(completed_at DESC);

-- RLS Policies
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

-- Kullanıcılar sadece kendi sonuçlarını görebilir
CREATE POLICY "Users can view own results" ON public.quiz_results
    FOR SELECT USING (user_id = auth.uid());

-- Adminler tüm sonuçları görebilir
CREATE POLICY "Admins can view all results" ON public.quiz_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Kullanıcılar yeni sonuç ekleyebilir
CREATE POLICY "Users can create own results" ON public.quiz_results
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Grant permissions
GRANT SELECT ON public.quiz_results TO authenticated;
GRANT INSERT ON public.quiz_results TO authenticated;