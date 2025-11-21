-- Takvim etkinlikleri tablosu
CREATE TABLE public.calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME,
    type TEXT CHECK (type IN ('EXAM', 'LESSON', 'DEADLINE', 'OTHER')),
    description TEXT,
    created_by UUID REFERENCES public.users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_calendar_events_updated_at
    BEFORE UPDATE ON public.calendar_events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_calendar_events_date ON public.calendar_events(event_date);
CREATE INDEX idx_calendar_events_type ON public.calendar_events(type);
CREATE INDEX idx_calendar_events_is_active ON public.calendar_events(is_active);

-- RLS Policies
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- Tüm kullanıcılar aktif etkinlikleri görebilir
CREATE POLICY "All users can view active events" ON public.calendar_events
    FOR SELECT USING (is_active = true);

-- Sadece adminler etkinlik yönetebilir
CREATE POLICY "Admins can manage calendar events" ON public.calendar_events
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Kullanıcılar kendi oluşturduğu etkinlikleri güncelleyebilir/silebilir
CREATE POLICY "Users can manage own events" ON public.calendar_events
    FOR ALL USING (created_by = auth.uid());

-- Grant permissions
GRANT SELECT ON public.calendar_events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.calendar_events TO authenticated;