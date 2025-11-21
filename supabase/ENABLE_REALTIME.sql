-- ============================================
-- ENABLE REALTIME
-- Tablolar için realtime güncellemeleri aktifleştir
-- ============================================

-- Realtime için publication oluştur
ALTER PUBLICATION supabase_realtime ADD TABLE subjects;
ALTER PUBLICATION supabase_realtime ADD TABLE topics;
ALTER PUBLICATION supabase_realtime ADD TABLE questions;
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE calendar_events;
ALTER PUBLICATION supabase_realtime ADD TABLE practice_exams;

-- Başarı mesajı
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ REALTIME AKTİFLEŞTİRİLDİ!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Realtime aktif tablolar:';
    RAISE NOTICE '✅ subjects - Dersler';
    RAISE NOTICE '✅ topics - Konular';
    RAISE NOTICE '✅ questions - Sorular';
    RAISE NOTICE '✅ announcements - Duyurular';
    RAISE NOTICE '✅ messages - Mesajlar';
    RAISE NOTICE '✅ calendar_events - Etkinlikler';
    RAISE NOTICE '✅ practice_exams - Deneme Sınavları';
    RAISE NOTICE '========================================';
    RAISE NOTICE '🔴 Artık değişiklikler otomatik yansıyacak!';
    RAISE NOTICE '========================================';
END $$;
