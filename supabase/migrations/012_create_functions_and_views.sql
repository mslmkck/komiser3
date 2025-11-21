-- Kullanıcı oturum açtığında otomatik olarak users tablosuna kayıt oluştur
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        'student'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger'ı auth.users tablosuna ekle
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Kullanıcı profil tamamlama fonksiyonu
CREATE OR REPLACE FUNCTION public.complete_user_profile(
    p_name TEXT,
    p_avatar_url TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
    UPDATE public.users 
    SET 
        name = p_name,
        avatar_url = COALESCE(p_avatar_url, avatar_url),
        updated_at = NOW()
    WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Admin kullanıcı oluşturma fonksiyonu
CREATE OR REPLACE FUNCTION public.create_admin_user(
    p_email TEXT,
    p_name TEXT
)
RETURNS UUID AS $$
DECLARE
    new_user_id UUID;
BEGIN
    -- Sadece adminler kullanabilir
    IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin') THEN
        RAISE EXCEPTION 'Only admins can create admin users';
    END IF;

    -- Auth kullanıcısı oluştur
    INSERT INTO auth.users (email, raw_user_meta_data)
    VALUES (p_email, jsonb_build_object('name', p_name))
    RETURNING id INTO new_user_id;

    -- Users tablosuna admin olarak ekle
    INSERT INTO public.users (id, email, name, role)
    VALUES (new_user_id, p_email, p_name, 'admin');

    RETURN new_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Genel istatistikler için view
CREATE OR REPLACE VIEW public.dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM public.users WHERE role = 'student') as total_students,
    (SELECT COUNT(*) FROM public.subjects) as total_subjects,
    (SELECT COUNT(*) FROM public.questions WHERE is_active = true) as total_questions,
    (SELECT COUNT(*) FROM public.practice_exams WHERE is_active = true) as total_practice_exams,
    (SELECT COUNT(*) FROM public.quiz_results WHERE completed_at >= CURRENT_DATE - INTERVAL '7 days') as recent_quiz_results;

-- Kullanıcı performans view'ı
CREATE OR REPLACE VIEW public.user_performance AS
SELECT 
    u.id as user_id,
    u.name,
    u.email,
    COUNT(qr.id) as total_quizzes,
    AVG(qr.score_percentage) as average_score,
    MAX(qr.completed_at) as last_quiz_date,
    SUM(qr.total_questions) as total_questions_answered,
    SUM(qr.correct_answers) as total_correct_answers
FROM public.users u
LEFT JOIN public.quiz_results qr ON u.id = qr.user_id
WHERE u.role = 'student'
GROUP BY u.id, u.name, u.email;

-- Soru istatistikleri view'ı
CREATE OR REPLACE VIEW public.question_stats AS
SELECT 
    q.id as question_id,
    q.text,
    s.title as subject_title,
    COUNT(qr.id) as times_answered,
    COUNT(CASE WHEN qr.correct_answers > 0 THEN 1 END) as times_correct,
    CASE 
        WHEN COUNT(qr.id) > 0 THEN 
            ROUND((COUNT(CASE WHEN qr.correct_answers > 0 THEN 1 END)::NUMERIC / COUNT(qr.id) * 100), 2)
        ELSE 0 
    END as success_rate
FROM public.questions q
JOIN public.subjects s ON q.subject_id = s.id
LEFT JOIN public.quiz_results qr ON qr.subject_id = s.id
WHERE q.is_active = true
GROUP BY q.id, q.text, s.title;

-- Grant permissions for views
GRANT SELECT ON public.dashboard_stats TO authenticated;
GRANT SELECT ON public.user_performance TO authenticated;
GRANT SELECT ON public.question_stats TO authenticated;