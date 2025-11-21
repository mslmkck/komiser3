-- Konular tablosu (derslere ait konular)
CREATE TABLE public.topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_topics_updated_at
    BEFORE UPDATE ON public.topics
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_topics_subject_id ON public.topics(subject_id);

-- RLS Policies
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

-- Tüm kullanıcılar konuları görebilir
CREATE POLICY "All users can view topics" ON public.topics
    FOR SELECT USING (true);

-- Sadece adminler konuları yönetebilir
CREATE POLICY "Only admins can manage topics" ON public.topics
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Grant permissions
GRANT SELECT ON public.topics TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.topics TO authenticated;