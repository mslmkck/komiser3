-- ============================================
-- REALTIME AKTİFLEŞTİRME (BASİT VERSİYON)
-- ============================================

-- Tüm tabloları tek seferde ekle
DO $$
DECLARE
    table_name text;
    table_names text[] := ARRAY[
        'users',
        'subjects', 
        'topics',
        'questions',
        'messages',
        'announcements',
        'calendar_events',
        'notes',
        'quiz_results',
        'topic_progress',
        'practice_exams',
        'question_reports'
    ];
BEGIN
    FOREACH table_name IN ARRAY table_names
    LOOP
        BEGIN
            -- Önce tabloyu kaldır (varsa)
            EXECUTE format('ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS %I', table_name);
            RAISE NOTICE 'Dropped % from publication (if existed)', table_name;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Could not drop % (probably not in publication): %', table_name, SQLERRM;
        END;
        
        BEGIN
            -- Şimdi tabloyu ekle
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE %I', table_name);
            RAISE NOTICE '✅ Added % to realtime publication', table_name;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE '❌ Could not add % to publication: %', table_name, SQLERRM;
        END;
    END LOOP;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ REALTIME CONFIGURATION COMPLETE!';
    RAISE NOTICE '========================================';
END $$;

-- Kontrol et
SELECT 
    schemaname,
    tablename,
    'supabase_realtime' as publication
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;
