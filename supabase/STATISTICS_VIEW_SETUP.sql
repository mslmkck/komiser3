-- İSTATİSTİKLER SAYFASI İÇİN VERİ YAPISI KONTROLÜ VE KURULUM
-- Bu dosya mevcut veritabanı yapısını kontrol eder ve gerekli view'ları oluşturur

-- ============================================
-- 1. MEVCUT TABLOLARI KONTROL ET
-- ============================================

-- Quiz Results tablosu kontrolü
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'quiz_results'
ORDER BY ordinal_position;

-- Topic Progress tablosu kontrolü
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'topic_progress'
ORDER BY ordinal_position;


-- ============================================
-- 2. KULLANICI İSTATİSTİKLERİ VIEW'I OLUŞTUR
-- ============================================

-- Eğer view varsa sil
DROP VIEW IF EXISTS user_statistics;

-- Kullanıcı istatistikleri view'i oluştur
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
  u.id as user_id,
  u.name as user_name,
  u.email,
  
  -- Toplam çözülen soru sayısı
  COALESCE(SUM(qr.total_questions), 0) as total_questions_solved,
  
  -- Toplam doğru cevap sayısı
  COALESCE(SUM(qr.correct_answers), 0) as total_correct_answers,
  
  -- Başarı oranı (%)
  CASE 
    WHEN SUM(qr.total_questions) > 0 
    THEN ROUND((SUM(qr.correct_answers)::numeric / SUM(qr.total_questions)::numeric) * 100, 0)
    ELSE 0 
  END as success_rate,
  
  -- Toplam quiz sayısı
  COUNT(DISTINCT qr.id) as total_quizzes,
  
  -- Tamamlanan konu sayısı
  (SELECT COUNT(*) 
   FROM topic_progress tp 
   WHERE tp.user_id = u.id AND tp.is_completed = true) as completed_topics,
  
  -- Son aktivite tarihi
  MAX(qr.completed_at) as last_activity_date,
  
  -- Bugün çözülen soru sayısı
  COALESCE(
    (SELECT SUM(qr2.total_questions) 
     FROM quiz_results qr2 
     WHERE qr2.user_id = u.id 
       AND DATE(qr2.completed_at) = CURRENT_DATE),
    0
  ) as today_questions,
  
  -- Bu hafta çözülen soru sayısı
  COALESCE(
    (SELECT SUM(qr2.total_questions) 
     FROM quiz_results qr2 
     WHERE qr2.user_id = u.id 
       AND qr2.completed_at >= CURRENT_DATE - INTERVAL '7 days'),
    0
  ) as week_questions

FROM users u
LEFT JOIN quiz_results qr ON qr.user_id = u.id
WHERE u.role = 'student'
GROUP BY u.id, u.name, u.email;


-- ============================================
-- 3. HAFTALIK AKTİVİTE VIEW'I OLUŞTUR
-- ============================================

-- Eğer view varsa sil
DROP VIEW IF EXISTS weekly_activity;

-- Haftalık aktivite view'i oluştur
CREATE OR REPLACE VIEW weekly_activity AS
WITH last_7_days AS (
  SELECT 
    generate_series(
      CURRENT_DATE - INTERVAL '6 days',
      CURRENT_DATE,
      '1 day'::interval
    )::date as activity_date
),
daily_stats AS (
  SELECT 
    qr.user_id,
    DATE(qr.completed_at) as activity_date,
    SUM(qr.total_questions) as questions_count
  FROM quiz_results qr
  WHERE qr.completed_at >= CURRENT_DATE - INTERVAL '6 days'
  GROUP BY qr.user_id, DATE(qr.completed_at)
)
SELECT 
  u.id as user_id,
  u.name as user_name,
  d.activity_date,
  CASE EXTRACT(DOW FROM d.activity_date)
    WHEN 0 THEN 'Paz'
    WHEN 1 THEN 'Pzt'
    WHEN 2 THEN 'Sal'
    WHEN 3 THEN 'Çar'
    WHEN 4 THEN 'Per'
    WHEN 5 THEN 'Cum'
    WHEN 6 THEN 'Cmt'
  END as day_name,
  COALESCE(ds.questions_count, 0) as questions_count
FROM users u
CROSS JOIN last_7_days d
LEFT JOIN daily_stats ds ON ds.user_id = u.id AND ds.activity_date = d.activity_date
WHERE u.role = 'student'
ORDER BY u.id, d.activity_date;


-- ============================================
-- 4. DERS BAZLI İLERLEME VIEW'I OLUŞTUR
-- ============================================

-- Eğer view varsa sil
DROP VIEW IF EXISTS subject_progress;

-- Ders bazlı ilerleme view'i oluştur
CREATE OR REPLACE VIEW subject_progress AS
SELECT 
  u.id as user_id,
  u.name as user_name,
  s.id as subject_id,
  s.title as subject_title,
  s.color as subject_color,
  
  -- Bu dersteki toplam soru sayısı
  COALESCE(SUM(qr.total_questions), 0) as total_questions,
  
  -- Bu dersteki doğru cevap sayısı
  COALESCE(SUM(qr.correct_answers), 0) as correct_answers,
  
  -- Bu dersteki başarı oranı
  CASE 
    WHEN SUM(qr.total_questions) > 0 
    THEN ROUND((SUM(qr.correct_answers)::numeric / SUM(qr.total_questions)::numeric) * 100, 0)
    ELSE 0 
  END as progress_percentage,
  
  -- Bu dersteki tamamlanan konu sayısı
  (SELECT COUNT(*) 
   FROM topic_progress tp 
   WHERE tp.user_id = u.id 
     AND tp.subject_id = s.id 
     AND tp.is_completed = true) as completed_topics,
  
  -- Bu dersteki toplam konu sayısı
  (SELECT COUNT(*) 
   FROM topics t 
   WHERE t.subject_id = s.id) as total_topics

FROM users u
CROSS JOIN subjects s
LEFT JOIN quiz_results qr ON qr.user_id = u.id AND qr.subject_id = s.id
WHERE u.role = 'student'
GROUP BY u.id, u.name, s.id, s.title, s.color
ORDER BY u.id, s.title;


-- ============================================
-- 5. RLS POLİTİKALARI OLUŞTUR
-- ============================================

-- View'lar için RLS etkinleştir
ALTER VIEW user_statistics SET (security_invoker = true);
ALTER VIEW weekly_activity SET (security_invoker = true);
ALTER VIEW subject_progress SET (security_invoker = true);


-- ============================================
-- 6. TEST SORGUSU - KULLANICI İSTATİSTİKLERİ
-- ============================================

-- Giriş yapmış kullanıcının istatistiklerini getir
SELECT * FROM user_statistics WHERE user_id = auth.uid();

-- Giriş yapmış kullanıcının haftalık aktivitesini getir
SELECT 
  day_name,
  questions_count
FROM weekly_activity 
WHERE user_id = auth.uid()
ORDER BY activity_date;

-- Giriş yapmış kullanıcının ders bazlı ilerlemesini getir
SELECT 
  subject_title,
  subject_color,
  progress_percentage,
  completed_topics,
  total_topics
FROM subject_progress 
WHERE user_id = auth.uid()
ORDER BY subject_title;


-- ============================================
-- 7. PERFORMANS İYİLEŞTİRME İNDEKSLERİ
-- ============================================

-- Quiz results için indeksler (eğer yoksa)
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_date 
ON quiz_results(user_id, completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_quiz_results_subject 
ON quiz_results(subject_id, user_id);

-- Topic progress için indeksler (eğer yoksa)
CREATE INDEX IF NOT EXISTS idx_topic_progress_user_subject 
ON topic_progress(user_id, subject_id, is_completed);

CREATE INDEX IF NOT EXISTS idx_topic_progress_completed 
ON topic_progress(user_id, is_completed, completed_at DESC);


-- ============================================
-- 8. YARDIMCI FONKSİYONLAR
-- ============================================

-- Kullanıcının günlük hedefini kontrol eden fonksiyon
CREATE OR REPLACE FUNCTION check_daily_goal(target_questions INTEGER DEFAULT 50)
RETURNS TABLE (
  achieved BOOLEAN,
  today_count INTEGER,
  remaining INTEGER,
  percentage INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(qr.total_questions), 0) >= target_questions as achieved,
    COALESCE(SUM(qr.total_questions), 0)::INTEGER as today_count,
    GREATEST(target_questions - COALESCE(SUM(qr.total_questions), 0), 0)::INTEGER as remaining,
    LEAST(ROUND((COALESCE(SUM(qr.total_questions), 0)::numeric / target_questions::numeric) * 100, 0), 100)::INTEGER as percentage
  FROM quiz_results qr
  WHERE qr.user_id = auth.uid()
    AND DATE(qr.completed_at) = CURRENT_DATE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================
-- 9. BAŞARIYLA TAMAMLANDI
-- ============================================

SELECT 'İstatistikler sayfası için veritabanı yapısı başarıyla oluşturuldu!' as message;
