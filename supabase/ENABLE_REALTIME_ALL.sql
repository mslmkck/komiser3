-- ============================================
-- TÜM TABLOLAR İÇİN REALTIME AKTİFLEŞTİRME
-- ============================================

-- Mevcut publication'ı kontrol et
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';

-- Önce mevcut tabloları kaldır (hata vermemesi için)
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS users;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS subjects;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS topics;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS questions;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS messages;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS announcements;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS calendar_events;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS notes;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS quiz_results;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS topic_progress;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS practice_exams;
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS question_reports;

-- Şimdi tüm tabloları ekle
ALTER PUBLICATION supabase_realtime ADD TABLE users;
ALTER PUBLICATION supabase_realtime ADD TABLE subjects;
ALTER PUBLICATION supabase_realtime ADD TABLE topics;
ALTER PUBLICATION supabase_realtime ADD TABLE questions;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_events;
ALTER PUBLICATION supabase_realtime ADD TABLE notes;
ALTER PUBLICATION supabase_realtime ADD TABLE quiz_results;
ALTER PUBLICATION supabase_realtime ADD TABLE topic_progress;
ALTER PUBLICATION supabase_realtime ADD TABLE practice_exams;
ALTER PUBLICATION supabase_realtime ADD TABLE question_reports;

-- Kontrol et
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';

-- Başarı mesajı
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ REALTIME TÜM TABLOLAR İÇİN AKTİF!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Realtime aktif tablolar:';
    RAISE NOTICE '✅ users';
    RAISE NOTICE '✅ subjects';
    RAISE NOTICE '✅ topics';
    RAISE NOTICE '✅ questions';
    RAISE NOTICE '✅ messages';
    RAISE NOTICE '✅ announcements';
    RAISE NOTICE '✅ calendar_events';
    RAISE NOTICE '✅ notes';
    RAISE NOTICE '✅ quiz_results';
    RAISE NOTICE '✅ topic_progress';
    RAISE NOTICE '✅ practice_exams';
    RAISE NOTICE '✅ question_reports';
    RAISE NOTICE '========================================';
    RAISE NOTICE '🔴 Artık tüm değişiklikler otomatik yansıyacak!';
    RAISE NOTICE '========================================';
END $$;
