-- calendar_events tablosunu onar ve eksik sütunları ekle
ALTER TABLE public.calendar_events 
ADD COLUMN IF NOT EXISTS event_time TEXT,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS type TEXT;

-- RLS Politikalarını güncelle
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own events" ON public.calendar_events;
CREATE POLICY "Users can view their own events"
ON public.calendar_events FOR SELECT
USING (auth.uid() = created_by);

DROP POLICY IF EXISTS "Users can insert their own events" ON public.calendar_events;
CREATE POLICY "Users can insert their own events"
ON public.calendar_events FOR INSERT
WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "Users can delete their own events" ON public.calendar_events;
CREATE POLICY "Users can delete their own events"
ON public.calendar_events FOR DELETE
USING (auth.uid() = created_by);

-- Schema cache reload
NOTIFY pgrst, 'reload schema';
