-- Deneme sınavı soruları tablosu
CREATE TABLE IF NOT EXISTS practice_exam_questions (
  id BIGSERIAL PRIMARY KEY,
  exam_id BIGINT NOT NULL REFERENCES practice_exams(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer INTEGER NOT NULL,
  explanation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_practice_exam_questions_exam_id ON practice_exam_questions(exam_id);

-- Enable RLS
ALTER TABLE practice_exam_questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Daha basit ve güvenli
-- Herkes okuyabilir (giriş yapmış kullanıcılar)
DROP POLICY IF EXISTS "Anyone can view practice exam questions" ON practice_exam_questions;
CREATE POLICY "Authenticated users can view practice exam questions"
  ON practice_exam_questions FOR SELECT
  TO authenticated
  USING (true);

-- Anonim kullanıcılar da okuyabilir (eğer gerekirse)
DROP POLICY IF EXISTS "Public can view practice exam questions" ON practice_exam_questions;
CREATE POLICY "Public can view practice exam questions"
  ON practice_exam_questions FOR SELECT
  TO anon
  USING (true);

-- Sadece admin ekleyebilir
DROP POLICY IF EXISTS "Only admins can insert practice exam questions" ON practice_exam_questions;
CREATE POLICY "Only admins can insert practice exam questions"
  ON practice_exam_questions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Sadece admin güncelleyebilir
DROP POLICY IF EXISTS "Only admins can update practice exam questions" ON practice_exam_questions;
CREATE POLICY "Only admins can update practice exam questions"
  ON practice_exam_questions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Sadece admin silebilir
DROP POLICY IF EXISTS "Only admins can delete practice exam questions" ON practice_exam_questions;
CREATE POLICY "Only admins can delete practice exam questions"
  ON practice_exam_questions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Realtime'ı etkinleştir
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'practice_exam_questions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE practice_exam_questions;
  END IF;
END $$;
