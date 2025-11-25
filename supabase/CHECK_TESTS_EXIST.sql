-- Testlerin Varlığını Kontrol Et

-- 1. Tüm testleri listele
SELECT 
    st.id,
    st.subject_id,
    s.title as ders_adi,
    st.title as test_adi,
    st.question_count,
    st.difficulty,
    st.created_at
FROM subject_tests st
LEFT JOIN subjects s ON s.id = st.subject_id
ORDER BY st.subject_id, st.id;

-- 2. Ders başına test sayısı
SELECT 
    s.id,
    s.title as ders_adi,
    COUNT(st.id) as test_sayisi
FROM subjects s
LEFT JOIN subject_tests st ON st.subject_id = s.id
GROUP BY s.id, s.title
ORDER BY s.id;

-- 3. Eğer test yoksa, örnek testler oluştur
-- Anayasa Hukuku için
INSERT INTO subject_tests (subject_id, title, description, difficulty, question_count)
SELECT '1', 'Test 1', 'Anayasa Hukuku Test 1', 'Orta', 0
WHERE NOT EXISTS (
    SELECT 1 FROM subject_tests WHERE subject_id = '1' AND title = 'Test 1'
);

INSERT INTO subject_tests (subject_id, title, description, difficulty, question_count)
SELECT '1', 'Test 2', 'Anayasa Hukuku Test 2', 'Orta', 0
WHERE NOT EXISTS (
    SELECT 1 FROM subject_tests WHERE subject_id = '1' AND title = 'Test 2'
);

-- 4. Test question_count'larını güncelle
UPDATE subject_tests 
SET question_count = (
    SELECT COUNT(*) 
    FROM questions 
    WHERE test_id = subject_tests.id::text
);

-- 5. Kontrol et
SELECT 
    st.id,
    st.title,
    st.question_count as stored_count,
    COUNT(q.id) as actual_count
FROM subject_tests st
LEFT JOIN questions q ON q.test_id = st.id::text
GROUP BY st.id, st.title, st.question_count
ORDER BY st.id;
