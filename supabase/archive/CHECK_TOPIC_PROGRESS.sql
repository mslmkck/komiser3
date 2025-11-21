-- ============================================
-- TOPIC PROGRESS KONTROLÜ
-- ============================================

-- Tablonun var olup olmadığını kontrol et
SELECT EXISTS (
   SELECT FROM information_schema.tables 
   WHERE table_schema = 'public'
   AND table_name = 'topic_progress'
) as table_exists;

-- Kayıt sayısını kontrol et
SELECT COUNT(*) as total_records FROM public.topic_progress;

-- Son 5 kaydı göster
SELECT 
    id,
    user_id,
    topic_id,
    subject_id,
    is_completed,
    completed_at,
    created_at
FROM public.topic_progress
ORDER BY completed_at DESC
LIMIT 5;

-- RLS policy'lerini kontrol et
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'topic_progress';

-- Realtime'da olup olmadığını kontrol et
SELECT tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime' 
AND tablename = 'topic_progress';
