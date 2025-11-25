-- PERFORMANS SAYFASI VERİLERİNİ KONTROL ET
-- Bu sorguları sırayla çalıştırın

-- ============================================
-- ADIM 1: Kullanıcıları Listele
-- ============================================
SELECT 
  id, 
  name, 
  email, 
  role,
  created_at
FROM users 
WHERE role = 'student'
ORDER BY created_at DESC;

-- Yukarıdaki sonuçtan kendi user_id'nizi kopyalayın (UUID formatında)
-- Örnek: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'


-- ============================================
-- ADIM 2: Genel İstatistikler (Tüm Öğrenciler)
-- ============================================
SELECT 
  u.name,
  u.email,
  COUNT(DISTINCT qr.id) as toplam_quiz,
  SUM(qr.total_questions) as toplam_soru,
  SUM(qr.correct_answers) as dogru_cevap,
  ROUND(AVG(qr.score_percentage), 2) as ortalama_basari
FROM users u
LEFT JOIN quiz_results qr ON qr.user_id = u.id
WHERE u.role = 'student'
GROUP BY u.id, u.name, u.email
ORDER BY toplam_soru DESC NULLS LAST;


-- ============================================
-- ADIM 3: Belirli Kullanıcının Quiz Sonuçları
-- ============================================
-- NOT: Aşağıdaki sorguyu çalıştırmadan önce
-- auth.uid() yerine kendi user_id'nizi yazabilirsiniz
-- Veya giriş yaptıysanız auth.uid() otomatik çalışır

SELECT 
  qr.id,
  s.title as ders,
  st.title as test,
  qr.total_questions as toplam_soru,
  qr.correct_answers as dogru,
  qr.score_percentage as basari_yuzdesi,
  qr.completed_at as tarih
FROM quiz_results qr
LEFT JOIN subjects s ON s.id = qr.subject_id
LEFT JOIN subject_tests st ON st.id = qr.test_id
WHERE qr.user_id = auth.uid(7dd78c70-9e05-410b-ab80-e16f75d6e77a)  -- Giriş yapmış kullanıcı
ORDER BY qr.completed_at DESC
LIMIT 20;


-- ============================================
-- ADIM 4: Tamamlanan Konular
-- ============================================
SELECT 
  s.title as ders,
  t.title as konu,
  tp.completed_at as tamamlanma_tarihi
FROM topic_progress tp
LEFT JOIN subjects s ON s.id = tp.subject_id
LEFT JOIN topics t ON t.id = tp.topic_id
WHERE tp.user_id = auth.uid()  -- Giriş yapmış kullanıcı
  AND tp.is_completed = true
ORDER BY tp.completed_at DESC
LIMIT 20;


-- ============================================
-- ADIM 5: Son 7 Günün Aktivitesi
-- ============================================
SELECT 
  DATE(qr.completed_at) as tarih,
  COUNT(*) as quiz_sayisi,
  SUM(qr.total_questions) as cozulen_soru
FROM quiz_results qr
WHERE qr.user_id = auth.uid()  -- Giriş yapmış kullanıcı
  AND qr.completed_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(qr.completed_at)
ORDER BY tarih DESC;


-- ============================================
-- ADIM 6: Veri Var mı Kontrol
-- ============================================
SELECT 
  'quiz_results' as tablo,
  COUNT(*) as kayit_sayisi
FROM quiz_results
WHERE user_id = auth.uid()

UNION ALL

SELECT 
  'topic_progress' as tablo,
  COUNT(*) as kayit_sayisi
FROM topic_progress
WHERE user_id = auth.uid()
  AND is_completed = true;
