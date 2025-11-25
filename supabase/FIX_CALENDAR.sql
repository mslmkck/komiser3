-- calendar_events tablosundaki eksik sütunu ekle
ALTER TABLE public.calendar_events 
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.users(id) ON DELETE CASCADE;

-- Eğer tablo RLS (Row Level Security) açık değilse aç
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- RLS Politikalarını güncelle (created_by sütununu kullanacak şekilde)
-- 1. Görme izni: Kendi oluşturdukları
DROP POLICY IF EXISTS "Users can view their own events" ON public.calendar_events;
CREATE POLICY "Users can view their own events"
ON public.calendar_events FOR SELECT
USING (auth.uid() = created_by);

-- 2. Ekleme izni: Kendi adına
DROP POLICY IF EXISTS "Users can insert their own events" ON public.calendar_events;
CREATE POLICY "Users can insert their own events"
ON public.calendar_events FOR INSERT
WITH CHECK (auth.uid() = created_by);

-- 3. Silme izni: Kendi oluşturdukları
DROP POLICY IF EXISTS "Users can delete their own events" ON public.calendar_events;
CREATE POLICY "Users can delete their own events"
ON public.calendar_events FOR DELETE
USING (auth.uid() = created_by);
