-- Sorular tablosu
CREATE TABLE public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    options JSONB NOT NULL, -- Array olarak sakla: ["A", "B", "C", "D", "E"]
    correct_answer INTEGER NOT NULL CHECK (correct_answer >= 0 AND correct_answer < 5),
    explanation TEXT,
    difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
    created_by UUID REFERENCES public.users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_questions_updated_at
    BEFORE UPDATE ON public.questions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_questions_subject_id ON public.questions(subject_id);
CREATE INDEX idx_questions_is_active ON public.questions(is_active);

-- RLS Policies
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

-- Tüm kullanıcılar aktif soruları görebilir
CREATE POLICY "All users can view active questions" ON public.questions
    FOR SELECT USING (is_active = true);

-- Sadece adminler tüm soruları görebilir ve yönetebilir
CREATE POLICY "Admins can manage all questions" ON public.questions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Grant permissions
GRANT SELECT ON public.questions TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.questions TO authenticated;