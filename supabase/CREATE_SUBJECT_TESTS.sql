-- Subject Tests Tablosu
-- Her ders için alt testler (Test 1, Test 2, Test 3...)

CREATE TABLE IF NOT EXISTS subject_tests (
  id BIGSERIAL PRIMARY KEY,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT CHECK (difficulty IN ('Kolay', 'Orta', 'Zor')),
  question_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_subject_tests_subject_id ON subject_tests(subject_id);

-- RLS Policies
ALTER TABLE subject_tests ENABLE ROW LEVEL SECURITY;

-- Herkes okuyabilir
CREATE POLICY "Anyone can view subject tests"
  ON subject_tests FOR SELECT
  USING (true);

-- Sadece admin ekleyebilir
CREATE POLICY "Only admins can insert subject tests"
  ON subject_tests FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Sadece admin güncelleyebilir
CREATE POLICY "Only admins can update subject tests"
  ON subject_tests FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Sadece admin silebilir
CREATE POLICY "Only admins can delete subject tests"
  ON subject_tests FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Questions tablosuna test_id kolonu ekle
ALTER TABLE questions ADD COLUMN IF NOT EXISTS test_id BIGINT REFERENCES subject_tests(id) ON DELETE CASCADE;

-- Index for test questions
CREATE INDEX IF NOT EXISTS idx_questions_test_id ON questions(test_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_subject_tests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER subject_tests_updated_at
  BEFORE UPDATE ON subject_tests
  FOR EACH ROW
  EXECUTE FUNCTION update_subject_tests_updated_at();

-- Realtime için
ALTER PUBLICATION supabase_realtime ADD TABLE subject_tests;

COMMENT ON TABLE subject_tests IS 'Her ders için alt testler (Test 1, Test 2, Test 3...)';
