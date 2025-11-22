-- HIZLI ÇÖZÜM: Test 5'e Soruları Bağla

-- ADIM 1: Test 5'in ID'sini bul
SELECT id, title, subject_id FROM subject_tests WHERE title = 'Test 5';
-- Sonuç: id = ? (örneğin 2)

-- ADIM 2: Test_id olmayan son soruları listele
SELECT id, LEFT(text, 60) as soru, subject_id, test_id, created_at 
FROM questions 
WHERE test_id IS NULL 
ORDER BY created_at DESC 
LIMIT 5;

-- ADIM 3: Bu soruları Test 5'e bağla (ID'yi yukarıdan al)
-- ⚠️ DİKKAT: id = 2 yerine gerçek Test ID'yi yaz!
UPDATE questions 
SET test_id = 2  -- Test 5'in gerçek ID'si
WHERE test_id IS NULL 
AND subject_id = '1'  -- Anayasa Hukuku
AND created_at > NOW() - INTERVAL '2 hours';  -- Son 2 saatte eklenen

-- ADIM 4: Kontrol et
SELECT 
    st.title,
    COUNT(q.id) as soru_sayisi,
    STRING_AGG(LEFT(q.text, 40), ' | ') as sorular
FROM subject_tests st
LEFT JOIN questions q ON q.test_id = st.id
WHERE st.title = 'Test 5'
GROUP BY st.title;

-- ADIM 5: Test tablosundaki question_count'u güncelle
UPDATE subject_tests 
SET question_count = (
    SELECT COUNT(*) FROM questions WHERE test_id = subject_tests.id
)
WHERE title = 'Test 5';
