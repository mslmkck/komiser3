-- Kullanıcı istatistiklerini kontrol et
-- Bu sorguyu Supabase SQL Editor'de çalıştırın

-- ADIM 1: Önce bu sorguyu çalıştırın ve kendi user_id'nizi bulun
SELECT id, name, email, role 
FROM users 
ORDER BY created_at DESC;

-- Yukarıdaki sonuçtan kendi user_id'nizi kopyalayın
-- Sonra aşağıdaki sorgularda 'YOUR_USER_ID_HERE' yerine yapıştırın

-- 2. Belirli bir kullanıcının quiz sonuçlarını kontrol et
-- (user_id'yi kendi kullanıcı ID'nizle değiştirin)
SELECT 
  qr.id,
  qr.user_id,
  qr.subject_id,
  s.title as subject_title,
  qr.test_id,
  qr.total_questions,
  qr.correct_answers,
  qr.score_percentage,
  qr.completed_at
FROM quiz_results qr
LEFT JOIN subjects s ON s.id = qr.subject_id
WHERE qr.user_id = 'YOUR_USER_ID_HERE'
ORDER BY qr.completed_at DESC
LIMIT 20;

-- 3. Kullanıcının topic progress'ini kontrol et
SELECT 
  tp.id,
  tp.user_id,
  tp.subject_id,
  s.title as subject_title,
  tp.topic_id,
  t.title as topic_title,
  tp.is_completed,
  tp.completed_at
FROM topic_progress tp
LEFT JOIN subjects s ON s.id = tp.subject_id
LEFT JOIN topics t ON t.id = tp.topic_id
WHERE tp.user_id = 'YOUR_USER_ID_HERE'
  AND tp.is_completed = true
ORDER BY tp.completed_at DESC
LIMIT 20;

-- 4. Genel istatistikler
SELECT 
  u.name,
  u.email,
  COUNT(DISTINCT qr.id) as total_quizzes,
  SUM(qr.total_questions) as total_questions_solved,
  SUM(qr.correct_answers) as total_correct_answers,
  ROUND(AVG(qr.score_percentage), 2) as average_score
FROM users u
LEFT JOIN quiz_results qr ON qr.user_id = u.id
WHERE u.role = 'student'
GROUP BY u.id, u.name, u.email
ORDER BY total_questions_solved DESC;

-- 5. Son 7 günün aktivitesi
SELECT 
  DATE(qr.completed_at) as date,
  COUNT(*) as quiz_count,
  SUM(qr.total_questions) as questions_solved
FROM quiz_results qr
WHERE qr.user_id = 'YOUR_USER_ID_HERE'
  AND qr.completed_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(qr.completed_at)
ORDER BY date DESC;
