-- Kişisel notlar tablosu
CREATE TABLE public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    color TEXT DEFAULT 'bg-yellow-100 border-yellow-200 text-yellow-900',
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON public.notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_notes_user_id ON public.notes(user_id);
CREATE INDEX idx_notes_is_pinned ON public.notes(is_pinned);

-- RLS Policies
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Kullanıcılar sadece kendi notlarını görebilir
CREATE POLICY "Users can view own notes" ON public.notes
    FOR SELECT USING (user_id = auth.uid());

-- Kullanıcılar sadece kendi notlarını yönetebilir
CREATE POLICY "Users can manage own notes" ON public.notes
    FOR ALL USING (user_id = auth.uid());

-- Grant permissions
GRANT SELECT ON public.notes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.notes TO authenticated;