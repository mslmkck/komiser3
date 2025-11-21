-- Örnek dersler
INSERT INTO public.subjects (id, title, description, icon, color, created_at, updated_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Anayasa Hukuku', 'Türkiye Cumhuriyeti Anayasası ve temel haklar', 'Scale', 'bg-blue-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'İdare Hukuku', 'İdari işlemler ve yargı denetimi', 'Building2', 'bg-green-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'Ceza Hukuku', 'Genel ve özel hükümler', 'Gavel', 'bg-red-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'Hukuk Usulü', 'Ceza ve hukuk usulü hükümleri', 'FileText', 'bg-purple-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'Ticaret Hukuku', 'Ticari işletme ve şirketler', 'Briefcase', 'bg-yellow-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'Borçlar Hukuku', 'Genel hükümler ve sözleşmeler', 'FileSpreadsheet', 'bg-indigo-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'Medeni Hukuk', 'Aile ve eşya hukuku', 'Users', 'bg-pink-500', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'İş Hukuku', 'İş sözleşmeleri ve sendikalar', 'HardHat', 'bg-orange-500', NOW(), NOW());

-- Örnek konular (Anayasa Hukuku)
INSERT INTO public.topics (id, subject_id, title, content, created_at, updated_at) VALUES
('660e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440001', 'Temel Hak ve Ödevler', 'Anayasa''nın 2. kısmı kapsamında temel hak ve ödevlerin korunması', NOW(), NOW()),
('660e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440001', 'Yasama Yetkisi', 'TBMM''nin yapısı ve görevleri', NOW(), NOW()),
('660e8400-e29b-41d4-a716-446655440103', '550e8400-e29b-41d4-a716-446655440001', 'Yürütme Yetkisi', 'Cumhurbaşkanı ve Bakanlar Kurulu', NOW(), NOW()),
('660e8400-e29b-41d4-a716-446655440104', '550e8400-e29b-41d4-a716-446655440001', 'Yargı Yetkisi', 'Bağımsız mahkemeler ve yargı denetimi', NOW(), NOW());

-- Örnek sorular (Anayasa Hukuku)
INSERT INTO public.questions (id, subject_id, text, options, correct_answer, explanation, difficulty_level, created_at, updated_at) VALUES
('770e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440001', 'Türkiye Cumhuriyeti Anayasası''na göre, temel hak ve hürriyetlerin sınırlanması için aşağıdakilerden hangisi gerekli değildir?', '["Anayasa''ya uygunluk", "Sadece kanunla sınırlanma", "Ölçülülük ilkesine uygunluk", "Eşitlik ilkesine aykırı olmama", "Kamu yararı"]','4', 'Temel hak ve hürriyetlerin sınırlanmasında eşitlik ilkesine aykırılık gerekli değildir, bu bir sınırlama nedeni değildir.', 2, NOW(), NOW()),

('770e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440001', 'Anayasa''ya göre, Türkiye Büyük Millet Meclisi''nin yapacağı seçimlerden biri aşağıdakilerden hangisidir?', '["Cumhurbaşkanı seçimi", "Anayasa Mahkemesi üyeleri seçimi", "Yüksek Seçim Kurulu üyeleri seçimi", "Danıştay üyeleri seçimi", "Hâkimler ve Savcılar Kurulu üyeleri seçimi"]','1', 'TBMM, Anayasa Mahkemesi üyelerinin bir kısmını seçer. Bu, Anayasa''nın 146. maddesinde düzenlenmiştir.', 3, NOW(), NOW()),

('770e8400-e29b-41d4-a716-446655440203', '550e8400-e29b-41d4-a716-446655440001', 'Anayasa''nın 125. maddesi uyarınca, idari işlemlere karşı açılacak davalarda yargı denetimi nasıl yapılır?', '["Sadece hukuka uygunluk yönünden", "Sadekin takdir yetkisi yönünden", "Hem hukuka uygunluk hem de takdir yetkisi yönünden", "Sadece usul yönünden", "Sadece yetki yönünden"]','0', 'Anayasa''nın 125. maddesine göre, yargı denetimi idari işlemlerin hukuka uygunluğu yönünden yapılır.', 2, NOW(), NOW()),

('770e8400-e29b-41d4-a716-446655440204', '550e8400-e29b-41d4-a716-446655440001', '1982 Anayasası''na göre, hangi durumda temel hak ve hürriyetlerin tümü veya bir kısmı kanunla sınırlanamaz?', '["Savaş hali", "Seferberlik hali", "Olağanüstü hâl", "Sıkıyönetim hali", "Hiçbir durumda"]','4', '1982 Anayasası''na göre, temel hak ve hürriyetlerin özü dokunulmazdır ve hiçbir durumda tümüyle veya bir kısmıyla kanunla sınırlanamaz.', 4, NOW(), NOW()),

('770e8400-e29b-41d4-a716-446655440205', '550e8400-e29b-41d4-a716-446655440001', 'Anayasa''ya göre, Cumhurbaşkanı''nın görev süresi kaç yıldır?', '["3 yıl", "4 yıl", "5 yıl", "6 yıl", "7 yıl"]','2', 'Anayasa''nın 101. maddesine göre, Cumhurbaşkanı''nın görev süresi 5 yıldır.', 1, NOW(), NOW());

-- Örnek deneme sınavları
INSERT INTO public.practice_exams (id, title, description, duration_minutes, difficulty, question_count, created_at, updated_at) VALUES
('880e8400-e29b-41d4-a716-446655440301', 'Anayasa Hukuku Deneme Sınavı 1', 'Temel anayasa hukuku konularını kapsayan deneme sınavı', 60, 'Orta', 20, NOW(), NOW()),
('880e8400-e29b-41d4-a716-446655440302', 'İdare Hukuku Deneme Sınavı 1', 'İdari işlemler ve yargı denetimi konularını kapsayan sınav', 60, 'Orta', 20, NOW(), NOW()),
('880e8400-e29b-41d4-a716-446655440303', 'Ceza Hukuku Deneme Sınavı 1', 'Genel ceza hukuku hükümlerini içeren deneme sınavı', 60, 'Zor', 25, NOW(), NOW());

-- Örnek duyurular
INSERT INTO public.announcements (id, title, type, created_at, updated_at) VALUES
('990e8400-e29b-41d4-a716-446655440401', '2024 Yılı Komiser Yardımcılığı Sınavı Tarihleri Açıklandı', 'exam', NOW(), NOW()),
('990e8400-e29b-41d4-a716-446655440402', 'Yeni Anayasa Hukuku Soruları Eklendi', 'content', NOW(), NOW()),
('990e8400-e29b-41d4-a716-446655440403', 'Sistem Bakımı - 25 Kasım 2024', 'system', NOW(), NOW());