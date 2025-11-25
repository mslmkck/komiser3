-- Takvimdeki "type" kısıtlamasını kaldır (Hata: 23514)
ALTER TABLE public.calendar_events DROP CONSTRAINT IF EXISTS calendar_events_type_check;

-- Type sütununu TEXT yap (esneklik için)
ALTER TABLE public.calendar_events ALTER COLUMN type TYPE TEXT;
