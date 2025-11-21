-- ============================================
-- BASİT ÇÖZÜM - Sadece Ana Sorun
-- Admin'in eklediği içerik öğrencide görünsün
-- ============================================

-- 1. SUBJECTS - Dersler
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'subjects') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON subjects';
    END LOOP;
END $$;

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "subjects_read_all" ON subjects 
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "subjects_admin_write" ON subjects 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- 2. TOPICS - Konular
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'topics') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON topics';
    END LOOP;
END $$;

ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "topics_read_all" ON topics 
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "topics_admin_write" ON topics 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- 3. QUESTIONS - Sorular
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'questions') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON questions';
    END LOOP;
END $$;

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "questions_read_all" ON questions 
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "questions_admin_write" ON questions 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- 4. ANNOUNCEMENTS - Duyurular
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'announcements') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON announcements';
    END LOOP;
END $$;

ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "announcements_read_all" ON announcements 
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "announcements_admin_write" ON announcements 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- 5. CALENDAR_EVENTS - Etkinlikler
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'calendar_events') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON calendar_events';
    END LOOP;
END $$;

ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "calendar_events_read_all" ON calendar_events 
FOR SELECT TO authenticated, anon USING (is_active = true);

CREATE POLICY "calendar_events_admin_write" ON calendar_events 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

CREATE POLICY "calendar_events_user_own" ON calendar_events 
FOR ALL TO authenticated
USING (created_by = auth.uid());

-- 6. PRACTICE_EXAMS - Deneme Sınavları
-- ============================================
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'practice_exams') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON practice_exams';
    END LOOP;
END $$;

ALTER TABLE practice_exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "practice_exams_read_all" ON practice_exams 
FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "practice_exams_admin_write" ON practice_exams 
FOR ALL TO authenticated
USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- BAŞARI MESAJI
DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ SORUN ÇÖZÜLDÜ!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Artık:';
  RAISE NOTICE '✅ Admin eklediği dersler → Öğrencide görünür';
  RAISE NOTICE '✅ Admin eklediği sorular → Öğrencide görünür';
  RAISE NOTICE '✅ Admin eklediği duyurular → Öğrencide görünür';
  RAISE NOTICE '✅ Admin eklediği etkinlikler → Öğrencide görünür';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Güncellenen politikalar:';
  RAISE NOTICE '- subjects: % politika', (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'subjects');
  RAISE NOTICE '- topics: % politika', (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'topics');
  RAISE NOTICE '- questions: % politika', (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'questions');
  RAISE NOTICE '- announcements: % politika', (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'announcements');
  RAISE NOTICE '- calendar_events: % politika', (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'calendar_events');
  RAISE NOTICE '========================================';
END $$;
