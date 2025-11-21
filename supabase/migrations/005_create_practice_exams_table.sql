-- Deneme sınavları tablosu
CREATE TABLE public.practice_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    duration_minutes INTEGER NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('Kolay', 'Orta', 'Zor')),
    question_count INTEGER NOT NULL,
    created_by UUID REFERENCES public.users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Deneme sınavı soruları ilişki tablosu
CREATE TABLE public.practice_exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES public.practice_exams(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    UNIQUE(exam_id, question_id),
    UNIQUE(exam_id, order_index)
);

-- Updated_at trigger
CREATE TRIGGER update_practice_exams_updated_at
    BEFORE UPDATE ON public.practice_exams
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_practice_exams_created_by ON public.practice_exams(created_by);
CREATE INDEX idx_practice_exams_is_active ON public.practice_exams(is_active);
CREATE INDEX idx_practice_exam_questions_exam_id ON public.practice_exam_questions(exam_id);
CREATE INDEX idx_practice_exam_questions_question_id ON public.practice_exam_questions(question_id);

-- RLS Policies
ALTER TABLE public.practice_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_exam_questions ENABLE ROW LEVEL SECURITY;

-- Tüm kullanıcılar aktif deneme sınavlarını görebilir
CREATE POLICY "All users can view active practice exams" ON public.practice_exams
    FOR SELECT USING (is_active = true);

-- Adminler tüm deneme sınavlarını görebilir ve yönetebilir
CREATE POLICY "Admins can manage all practice exams" ON public.practice_exams
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Tüm kullanıcılar sınav sorularını görebilir
CREATE POLICY "All users can view practice exam questions" ON public.practice_exam_questions
    FOR SELECT USING (true);

-- Adminler sınav sorularını yönetebilir
CREATE POLICY "Admins can manage practice exam questions" ON public.practice_exam_questions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Grant permissions
GRANT SELECT ON public.practice_exams TO anon, authenticated;
GRANT SELECT ON public.practice_exam_questions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.practice_exams TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.practice_exam_questions TO authenticated;