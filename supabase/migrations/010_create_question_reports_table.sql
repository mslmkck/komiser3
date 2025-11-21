-- Soru raporları tablosu (hatalı soru bildirimleri)
CREATE TABLE public.question_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'resolved', 'rejected')) DEFAULT 'pending',
    admin_note TEXT,
    resolved_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated_at trigger
CREATE TRIGGER update_question_reports_updated_at
    BEFORE UPDATE ON public.question_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_question_reports_question_id ON public.question_reports(question_id);
CREATE INDEX idx_question_reports_reporter_id ON public.question_reports(reporter_id);
CREATE INDEX idx_question_reports_status ON public.question_reports(status);
CREATE INDEX idx_question_reports_created_at ON public.question_reports(created_at DESC);

-- RLS Policies
ALTER TABLE public.question_reports ENABLE ROW LEVEL SECURITY;

-- Kullanıcılar kendi raporlarını görebilir
CREATE POLICY "Users can view own reports" ON public.question_reports
    FOR SELECT USING (reporter_id = auth.uid());

-- Adminler tüm raporları görebilir ve yönetebilir
CREATE POLICY "Admins can manage all reports" ON public.question_reports
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Kullanıcılar rapor oluşturabilir
CREATE POLICY "Users can create reports" ON public.question_reports
    FOR INSERT WITH CHECK (reporter_id = auth.uid());

-- Grant permissions
GRANT SELECT ON public.question_reports TO authenticated;
GRANT INSERT ON public.question_reports TO authenticated;
GRANT UPDATE ON public.question_reports TO authenticated;