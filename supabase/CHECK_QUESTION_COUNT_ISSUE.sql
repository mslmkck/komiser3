-- Soru Sayısı Tutarsızlığını Kontrol Et

-- 1. Anayasa Hukuku dersi için genel bilgiler
SELECT 
    s.id,
    s.title,
    s.question_count as subject_question_count,
    COUNT(DISTINCT q.id) as actual_question_count
FROM subjects s
LEFT JOIN questions q ON q.subject_id = s.id
WHERE s.id = '1'
GROUP BY s.id, s.title, s.question_count;

-- 2. Anayasa Hukuku testleri ve soru sayıları
SELECT 
    st.id as test_id,
    st.title as test_title,
    st.question_count as stored_count,
    COUNT(q.id) as actual_count,
    STRING_AGG(q.id::text, ', ') as question_ids
FROM subject_tests st
LEFT JOIN questions q ON q.test_id::text = st.id::text
WHERE st.subject_id = '1'
GROUP BY st.id, st.title, st.question_count
ORDER BY st.id;

-- 3. Anayasa Hukuku sorularının test_id durumu
SELECT 
    CASE 
        WHEN test_id IS NULL THEN 'Test atanmamış'
        ELSE 'Test ' || test_id
    END as test_durumu,
    COUNT(*) as soru_sayisi
FROM questions
WHERE subject_id = '1'
GROUP BY test_id
ORDER BY test_id;

-- 4. Test_id veri tipi kontrolü
SELECT 
    table_name,
    column_name, 
    data_type
FROM information_schema.columns
WHERE table_name IN ('questions', 'subject_tests') 
AND column_name IN ('id', 'test_id')
ORDER BY table_name, column_name;

-- 5. Tüm Anayasa Hukuku sorularını listele
SELECT 
    q.id,
    q.test_id,
    LEFT(q.text, 50) as soru_metni,
    q.created_at
FROM questions q
WHERE q.subject_id = '1'
ORDER BY q.id;
