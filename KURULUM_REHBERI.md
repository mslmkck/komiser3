# 📖 Detaylı Kurulum Rehberi

## 🎯 Adım Adım Kurulum

### 1️⃣ Supabase Projesi Oluşturma

1. [Supabase](https://supabase.com) hesabı oluşturun
2. "New Project" butonuna tıklayın
3. Proje adı: `komiser-egitim`
4. Database şifresi belirleyin (güçlü bir şifre)
5. Region: `Europe (Frankfurt)` (en yakın)
6. "Create new project" tıklayın

### 2️⃣ Veritabanı Kurulumu

Supabase Dashboard → SQL Editor'e gidin ve sırayla çalıştırın:

**Temel Tablolar:**
```sql
-- 1. Users tablosu
supabase/001_create_users_table.sql

-- 2. Subjects tablosu
supabase/002_create_subjects_table.sql

-- 3. Topics tablosu
supabase/003_create_topics_table.sql

-- 4. Questions tablosu
supabase/004_create_questions_table.sql

-- 5. Practice Exams tablosu
supabase/005_create_practice_exams_table.sql

-- 6. Calendar Events tablosu
supabase/006_create_calendar_events_table.sql

-- 7. Notes tablosu
supabase/007_create_notes_table.sql

-- 8. Messages tablosu
supabase/008_create_messages_table.sql

-- 9. Announcements tablosu
supabase/009_create_announcements_table.sql

-- 10. Question Reports tablosu
supabase/010_create_question_reports_table.sql

-- 11. Quiz Results tablosu
supabase/011_create_quiz_results_table.sql

-- 12. Functions and Views
supabase/012_create_functions_and_views.sql

-- 13. Topic Progress tablosu
supabase/CREATE_TOPIC_PROGRESS.sql

-- 14. Realtime aktifleştirme
supabase/ENABLE_REALTIME_SIMPLE.sql
```

**Örnek Veri (Opsiyonel):**
```sql
supabase/sample_data.sql
```

### 3️⃣ API Anahtarlarını Alma

1. Supabase Dashboard → Settings → API
2. **Project URL** kopyalayın
3. **anon public** anahtarını kopyalayın

### 4️⃣ Proje Kurulumu

```bash
# 1. Projeyi klonlayın
git clone https://github.com/mslmkck/komiser2.git
cd komiser2

# 2. Bağımlılıkları yükleyin
npm install

# 3. Environment dosyası oluşturun
cp .env.example .env.local

# 4. .env.local dosyasını düzenleyin
# VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY değerlerini girin

# 5. Uygulamayı başlatın
npm run dev
```

### 5️⃣ İlk Admin Hesabı

Uygulama açıldığında:

1. "Kayıt Ol" butonuna tıklayın
2. Bilgileri girin:
   - Ad: Admin
   - Email: admin@example.com
   - Şifre: güçlü bir şifre
3. Kayıt olduktan sonra Supabase'de role'ü değiştirin:

```sql
UPDATE public.users 
SET role = 'admin' 
WHERE email = 'admin@example.com';
```

4. Çıkış yapıp tekrar giriş yapın

## 🔧 Sorun Giderme

### Realtime Çalışmıyor

```sql
-- Realtime'ı tekrar aktifleştirin
supabase/ENABLE_REALTIME_SIMPLE.sql
```

### RLS Hataları

```sql
-- RLS policy'lerini kontrol edin
SELECT * FROM pg_policies WHERE tablename = 'users';

-- Gerekirse tekrar oluşturun
supabase/COMPLETE_RLS_POLICIES.sql
```

### Tablo Eksik

```sql
-- Hangi tabloların var olduğunu kontrol edin
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

## 📊 Veritabanı Şeması

```
users (Kullanıcılar)
├── subjects (Dersler)
│   ├── topics (Konular)
│   └── questions (Sorular)
├── quiz_results (Quiz Sonuçları)
├── topic_progress (Konu İlerlemesi)
├── messages (Mesajlar)
├── notes (Notlar)
├── calendar_events (Takvim)
├── announcements (Duyurular)
├── question_reports (Soru Raporları)
└── practice_exams (Deneme Sınavları)
```

## 🚀 Production Deployment

### Vercel Deployment

```bash
# 1. Vercel CLI yükleyin
npm i -g vercel

# 2. Deploy edin
vercel

# 3. Environment variables ekleyin
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# 4. Production deploy
vercel --prod
```

### Netlify Deployment

1. GitHub'a push edin
2. Netlify'da "New site from Git"
3. Repository seçin
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Environment variables ekleyin
6. Deploy

## 📞 Destek

Sorun yaşarsanız:
- GitHub Issues: [Issues](https://github.com/mslmkck/komiser2/issues)
- Email: support@example.com

## ✅ Kontrol Listesi

- [ ] Supabase projesi oluşturuldu
- [ ] Tüm SQL scriptleri çalıştırıldı
- [ ] Realtime aktifleştirildi
- [ ] .env.local dosyası oluşturuldu
- [ ] npm install çalıştırıldı
- [ ] Uygulama başlatıldı
- [ ] Admin hesabı oluşturuldu
- [ ] İlk ders eklendi
- [ ] Quiz çözüldü
- [ ] Realtime test edildi

Tüm adımlar tamamlandıysa, projeniz hazır! 🎉
