-- Subject Tests Tablosu için RLS Politikaları

-- 1. Önce RLS'in aktif olup olmadığını kontrol et
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'subject_tests';

-- 2. RLS'i aktif et (eğer değilse)
ALTER TABLE subject_tests ENABLE ROW LEVEL SECURITY;

-- 3. Mevcut politikaları kontrol et
SELECT * FROM pg_policies WHERE tablename = 'subject_tests';

-- 4. Eski politikaları temizle (varsa)
DROP POLICY IF EXISTS "Users can view all tests" ON subject_tests;
DROP POLICY IF EXISTS "Admins can manage tests" ON subject_tests;
DROP POLICY IF EXISTS "Enable read access for all users" ON subject_tests;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON subject_tests;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON subject_tests;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON subject_tests;

-- 5. Yeni politikalar oluştur

-- SELECT: Tüm authenticated kullanıcılar testleri görebilir
CREATE POLICY "Enable read access for all authenticated users"
ON subject_tests
FOR SELECT
TO authenticated
USING (true);

-- INSERT: Sadece admin kullanıcılar test ekleyebilir
CREATE POLICY "Enable insert for admin users"
ON subject_tests
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid() 
        AND users.role = 'admin'
    )
);

-- UPDATE: Sadece admin kullanıcılar test güncelleyebilir
CREATE POLICY "Enable update for admin users"
ON subject_tests
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid() 
        AND users.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid() 
        AND users.role = 'admin'
    )
);

-- DELETE: Sadece admin kullanıcılar test silebilir
CREATE POLICY "Enable delete for admin users"
ON subject_tests
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM users 
        WHERE users.id = auth.uid() 
        AND users.role = 'admin'
    )
);

-- 6. Politikaları kontrol et
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'subject_tests'
ORDER BY cmd;

-- 7. Test et - Testleri listele
SELECT 
    st.id,
    st.subject_id,
    s.title as ders_adi,
    st.title as test_adi,
    st.question_count
FROM subject_tests st
LEFT JOIN subjects s ON s.id = st.subject_id
ORDER BY st.subject_id, st.id;
