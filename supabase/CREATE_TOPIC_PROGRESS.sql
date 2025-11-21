-- ============================================
-- TOPIC PROGRESS TABLOSU
-- Kullanıcıların hangi konuları tamamladığını takip eder
-- ============================================

CREATE TABLE IF NOT EXISTS public.topic_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    topic_id TEXT NOT NULL,
    subject_id TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT true,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Bir kullanıcı bir konuyu sadece bir kez tamamlayabilir
    UNIQUE(user_id, topic_id)
);

-- Index'ler
CREATE INDEX IF NOT EXISTS idx_topic_progress_user_id ON public.topic_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_topic_progress_topic_id ON public.topic_progress(topic_id);
CREATE INDEX IF NOT EXISTS idx_topic_progress_subject_id ON public.topic_progress(subject_id);
CREATE INDEX IF NOT EXISTS idx_topic_progress_completed ON public.topic_progress(is_completed);

-- RLS Policies
ALTER TABLE public.topic_progress ENABLE ROW LEVEL SECURITY;

-- Önce mevcut policy'leri temizle
DROP POLICY IF EXISTS "Users can view own progress" ON public.topic_progress;
DROP POLICY IF EXISTS "Users can manage own progress" ON public.topic_progress;
DROP POLICY IF EXISTS "Admins can view all progress" ON public.topic_progress;

-- Yeni policy'ler
CREATE POLICY "Users can view own progress" ON public.topic_progress
    FOR SELECT 
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can manage own progress" ON public.topic_progress
    FOR ALL 
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all progress" ON public.topic_progress
    FOR SELECT 
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.topic_progress TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE topic_progress_id_seq TO authenticated;

-- Realtime için ekle
ALTER PUBLICATION supabase_realtime ADD TABLE topic_progress;

-- Başarı mesajı
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ TOPIC PROGRESS TABLOSU OLUŞTURULDU!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Özellikler:';
    RAISE NOTICE '✅ Kullanıcılar konu tamamlama durumunu takip edebilir';
    RAISE NOTICE '✅ Her konu için "Tamamlandı" butonu';
    RAISE NOTICE '✅ Genel istatistiklere bağlı';
    RAISE NOTICE '✅ RLS koruması aktif';
    RAISE NOTICE '========================================';
END $$;
