-- Test ve Soru İlişkisini Kontrol Et

-- 1. Test tablosunu kontrol et
SELECT id, title, question_count, created_at 
FROM subject_tests 
ORDER BY id DESC 
LIMIT 5;

-- 2. Questions tablosunda test_id olan soruları kontrol et
SELECT id, subject_id, test_id, text, created_at
FROM questions
WHERE test_id IS NOT NULL
ORDER BY id DESC
LIMIT 10;

-- 3. Test_id kolonunun veri tipini kontrol et
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'questions' 
AND column_name = 'test_id';

-- 4. Belirli bir test için soruları say
-- (Test ID'yi değiştir)
SELECT 
    st.id as test_id,
    st.title as test_title,
    st.question_count as stored_count,
    COUNT(q.id) as actual_count
FROM subject_tests st
LEFT JOIN questions q ON q.test_id = st.id
GROUP BY st.id, st.title, st.question_count
ORDER BY st.id DESC
LIMIT 5;

-- 5. Eğer test_id TEXT ise ve sayı olarak kaydediliyorsa sorun olabilir
-- Test için düzeltme:
-- UPDATE questions SET test_id = test_id::text WHERE test_id IS NOT NULL;
