-- Dersler tablosu
CREATE TABLE public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    color TEXT,
    question_count INTEGER DEFAULT 0,
    progress INTEGER DEFAULT 0,
    summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_subjects_updated_at
    BEFORE UPDATE ON public.subjects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

-- Tüm kullanıcılar dersleri görebilir
CREATE POLICY "All users can view subjects" ON public.subjects
    FOR SELECT USING (true);

-- Sadece adminler ders ekleyebilir, güncelleyebilir, silebilir
CREATE POLICY "Only admins can manage subjects" ON public.subjects
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Grant permissions
GRANT SELECT ON public.subjects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.subjects TO authenticated;