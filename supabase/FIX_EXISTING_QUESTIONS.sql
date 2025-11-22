-- Mevcut Soruları Test'e Bağla

-- 1. Önce hangi sorular test_id olmadan kayıtlı kontrol et
SELECT id, subject_id, test_id, LEFT(text, 50) as question_preview
FROM questions
WHERE test_id IS NULL
ORDER BY id DESC
LIMIT 10;

-- 2. Test 5'in gerçek ID'sini bul
SELECT id, title, subject_id 
FROM subject_tests 
WHERE title LIKE '%Test%5%' OR title = 'Test 5'
ORDER BY id DESC;

-- 3. Anayasa Hukuku'nun ID'sini bul
SELECT id, title 
FROM subjects 
WHERE title LIKE '%Anayasa%';

-- 4. Test 5'e ait olması gereken soruları bul ve güncelle
-- (Test ID ve Subject ID'yi yukarıdaki sorgulardan alıp değiştir)

-- ÖRNEK: Test ID = 2, Subject ID = '1' ise:
UPDATE questions 
SET test_id = 2 
WHERE subject_id = '1' 
AND test_id IS NULL 
AND created_at > NOW() - INTERVAL '1 hour'; -- Son 1 saatte eklenen sorular

-- Sonucu kontrol et
SELECT 
    st.id as test_id,
    st.title as test_title,
    COUNT(q.id) as question_count
FROM subject_tests st
LEFT JOIN questions q ON q.test_id = st.id
WHERE st.id = 2
GROUP BY st.id, st.title;
