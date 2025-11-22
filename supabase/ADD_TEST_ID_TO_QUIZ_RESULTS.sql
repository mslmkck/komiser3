-- quiz_results tablosuna test_id kolonu ekle

-- Kolon ekle (eğer yoksa)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name='quiz_results' 
        AND column_name='test_id'
    ) THEN
        ALTER TABLE quiz_results 
        ADD COLUMN test_id BIGINT REFERENCES subject_tests(id) ON DELETE SET NULL;
        
        -- Index ekle
        CREATE INDEX idx_quiz_results_test_id ON quiz_results(test_id);
        
        RAISE NOTICE 'test_id kolonu eklendi';
    ELSE
        RAISE NOTICE 'test_id kolonu zaten mevcut';
    END IF;
END $$;

-- Mevcut verileri kontrol et
SELECT 
    COUNT(*) as total_results,
    COUNT(test_id) as results_with_test_id,
    COUNT(*) - COUNT(test_id) as results_without_test_id
FROM quiz_results;
