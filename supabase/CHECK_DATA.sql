-- VERİ KONTROLÜ - Testler ve Kullanıcılar

-- 1. Kullanıcıları kontrol et
SELECT 
  id, 
  name, 
  email, 
  role,
  created_at
FROM users
ORDER BY created_at DESC;

-- 2. Subject Tests'leri kontrol et
SELECT 
  st.id,
  st.title,
  st.subject_id,
  s.title as subject_name,
  st.question_count,
  st.difficulty
FROM subject_tests st
LEFT JOIN subjects s ON s.id = st.subject_id
ORDER BY st.id;

-- 3. Test Questions'ları kontrol et
SELECT 
  tq.id,
  tq.test_id,
  st.title as test_name,
  tq.text,
  tq.correct_answer
FROM test_questions tq
LEFT JOIN subject_tests st ON st.id = tq.test_id
ORDER BY tq.test_id, tq.id
LIMIT 20;

-- 4. Quiz Results'ları kontrol et
SELECT 
  qr.id,
  qr.user_id,
  u.name as user_name,
  qr.subject_id,
  s.title as subject_name,
  qr.test_id,
  qr.total_questions,
  qr.correct_answers,
  qr.score_percentage,
  qr.completed_at
FROM quiz_results qr
LEFT JOIN users u ON u.id = qr.user_id
LEFT JOIN subjects s ON s.id = qr.subject_id
ORDER BY qr.completed_at DESC
LIMIT 20;

-- 5. Kullanıcı başına test sayısı
SELECT 
  u.name,
  u.role,
  COUNT(DISTINCT qr.test_id) as test_count,
  COUNT(qr.id) as quiz_count
FROM users u
LEFT JOIN quiz_results qr ON qr.user_id = u.id
GROUP BY u.id, u.name, u.role
ORDER BY test_count DESC;

-- 6. Subject başına test sayısı
SELECT 
  s.title as subject_name,
  COUNT(DISTINCT st.id) as test_count,
  SUM(st.question_count) as total_questions
FROM subjects s
LEFT JOIN subject_tests st ON st.subject_id = s.id
GROUP BY s.id, s.title
ORDER BY test_count DESC;
