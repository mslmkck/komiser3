-- ============================================
-- MEVCUT TABLO TİPLERİNİ KONTROL ET
-- ============================================

-- Subjects tablosunun yapısını göster
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'subjects'
ORDER BY ordinal_position;

-- Questions tablosunun yapısını göster
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'questions'
ORDER BY ordinal_position;

-- Practice_exams tablosunun yapısını göster
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'practice_exams'
ORDER BY ordinal_position;

-- Users tablosunun yapısını göster
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'users'
ORDER BY ordinal_position;
