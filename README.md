# 🎓 Komiser Yardımcılığı Eğitim Platformu

Modern ve kullanıcı dostu bir eğitim platformu. Komiser yardımcılığı sınavına hazırlananlar için geliştirilmiş kapsamlı bir öğrenme yönetim sistemi.

## ✨ Özellikler

### 👨‍🎓 Öğrenci Özellikleri
- 📚 **Ders Yönetimi** - Tüm derslere erişim ve konu takibi
- 📝 **Quiz Sistemi** - İnteraktif soru çözme ve anında geri bildirim
- 📊 **İstatistikler** - Detaylı performans analizi ve ilerleme takibi
- ✅ **Konu Tamamlama** - Tamamlanan konuları işaretleme
- 📅 **Takvim** - Sınav ve etkinlik takibi
- 💬 **Mesajlaşma** - Admin ile doğrudan iletişim
- 📝 **Notlar** - Kişisel not alma sistemi
- 🌙 **Dark Mode** - Göz dostu karanlık tema

### 👨‍💼 Admin Özellikleri
- 📚 **İçerik Yönetimi** - Ders, konu ve soru ekleme/düzenleme
- 👥 **Öğrenci Yönetimi** - Öğrenci performans takibi
- 📢 **Duyuru Sistemi** - Sistem geneli duyurular
- 📊 **Raporlama** - Detaylı analiz ve raporlar
- 🔍 **Soru Raporları** - Hatalı soru bildirimleri

### 🚀 Teknik Özellikler
- ⚡ **Realtime** - Anlık veri güncellemeleri
- 🎨 **Modern UI** - Tailwind CSS ile responsive tasarım
- 🔐 **Güvenli** - Supabase RLS ile veri güvenliği
- 📱 **Mobil Uyumlu** - Tüm cihazlarda mükemmel deneyim
- 🌐 **PWA Ready** - Progressive Web App desteği

## 🛠️ Teknolojiler

- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **Realtime:** Supabase Realtime
- **Charts:** Recharts
- **Icons:** Lucide React

## 📦 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn
- Supabase hesabı

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone https://github.com/mslmkck/komiser2.git
cd komiser2
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Environment değişkenlerini ayarlayın**
```bash
cp .env.example .env.local
```

`.env.local` dosyasını düzenleyin:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Supabase veritabanını kurun**

Supabase SQL Editor'de sırayla çalıştırın:
```bash
supabase/001_create_users_table.sql
supabase/002_create_subjects_table.sql
supabase/003_create_topics_table.sql
supabase/004_create_questions_table.sql
supabase/005_create_practice_exams_table.sql
supabase/006_create_calendar_events_table.sql
supabase/007_create_notes_table.sql
supabase/008_create_messages_table.sql
supabase/009_create_announcements_table.sql
supabase/010_create_question_reports_table.sql
supabase/011_create_quiz_results_table.sql
supabase/012_create_functions_and_views.sql
supabase/CREATE_TOPIC_PROGRESS.sql
supabase/ENABLE_REALTIME_SIMPLE.sql
```

5. **Uygulamayı başlatın**
```bash
npm run dev
```

Uygulama `http://localhost:5173` adresinde çalışacaktır.

## 📚 Kullanım

### İlk Giriş

**Admin Hesabı Oluşturma:**

Supabase SQL Editor'de admin hesabı oluşturun:
```sql
-- Admin kullanıcı oluştur
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, role)
VALUES ('admin@example.com', crypt('your_secure_password', gen_salt('bf')), NOW(), 'authenticated');

-- Users tablosuna ekle
INSERT INTO users (id, email, name, role)
SELECT id, email, 'Admin User', 'admin'
FROM auth.users
WHERE email = 'admin@example.com';
```

**Öğrenci Hesabı:**
- "Kayıt Ol" butonundan yeni hesap oluşturun
- Veya Supabase Dashboard'dan manuel olarak ekleyin

### Öğrenci Kullanımı

1. **Ders Seçin** - Ana sayfadan veya "Derslerim" menüsünden
2. **Konuları İnceleyin** - Ders detayında konuları okuyun
3. **Quiz Çözün** - "Sınavı Başlat" ile test çözün
4. **İlerlemenizi Takip Edin** - Dashboard'da istatistiklerinizi görün

### Admin Kullanımı

1. **İçerik Ekleyin** - Dersler menüsünden yeni ders/konu/soru ekleyin
2. **Öğrencileri İzleyin** - Öğrenciler menüsünden performansları görün
3. **Duyuru Yapın** - Ana sayfadan sistem duyuruları ekleyin

## 🗂️ Proje Yapısı

```
komiser2/
├── components/          # React bileşenleri
│   ├── Dashboard.tsx
│   ├── QuizRunner.tsx
│   ├── SubjectDetail.tsx
│   └── ...
├── src/
│   ├── hooks/          # Custom React hooks
│   ├── contexts/       # React contexts (Theme)
│   ├── lib/           # Supabase client
│   └── types.ts       # TypeScript tipleri
├── supabase/          # Veritabanı migration'ları
└── public/            # Statik dosyalar
```

## 🔐 Güvenlik

- ✅ Row Level Security (RLS) aktif
- ✅ Supabase Auth ile kimlik doğrulama
- ✅ API anahtarları environment variables'da
- ✅ XSS koruması
- ✅ CSRF koruması

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'feat: Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 👨‍💻 Geliştirici

**Müslüm Küçük**
- GitHub: [@mslmkck](https://github.com/mslmkck)

## 🙏 Teşekkürler

- [Supabase](https://supabase.com) - Backend altyapısı
- [Tailwind CSS](https://tailwindcss.com) - UI framework
- [Lucide](https://lucide.dev) - İkonlar
- [Recharts](https://recharts.org) - Grafikler

---

⭐ Projeyi beğendiyseniz yıldız vermeyi unutmayın!
