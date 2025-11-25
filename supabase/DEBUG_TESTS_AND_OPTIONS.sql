-- Testlerin ve Soru Şıklarının Kontrolü

-- 1. Tüm derslerin test sayılarını kontrol et
SELECT 
    s.id,
    s.title as ders_adi,
    COUNT(DISTINCT st.id) as test_sayisi,
    SUM(st.question_count) as toplam_soru
FROM subjects s
LEFT JOIN subject_tests st ON st.subject_id = s.id
GROUP BY s.id, s.title
ORDER BY s.id;

-- 2. Anayasa Hukuku testlerini detaylı göster
SELECT 
    st.id,
    st.title,
    st.description,
    st.question_count,
    st.difficulty,
    st.created_at
FROM subject_tests st
WHERE st.subject_id = '1'
ORDER BY st.id;

-- 3. Questions tablosundaki şık sayısını kontrol et
SELECT 
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'questions'
AND column_name LIKE 'option%'
ORDER BY column_name;

-- 4. Örnek bir sorunun tüm şıklarını göster
SELECT 
    id,
    LEFT(text, 50) as soru,
    option_a,
    option_b,
    option_c,
    option_d,
    option_e,
    correct_answer
FROM questions
WHERE subject_id = '1'
LIMIT 3;

-- 5. Option_e NULL olan soruları say
SELECT 
    COUNT(*) as option_e_null_count,
    COUNT(*) FILTER (WHERE option_e IS NOT NULL) as option_e_dolu_count
FROM questions
WHERE subject_id = '1';

-- 6. Test ID'leri ve veri tipleri
SELECT 
    table_name,
    column_name,
    data_type,
    character_maximum_length
FROM information_schema.columns
WHERE table_name IN ('subject_tests', 'questions')
AND column_name IN ('id', 'test_id', 'subject_id')
ORDER BY table_name, column_name;
