# 🔒 RLS Politikaları Rehberi

## Ne İçin?
Row Level Security (RLS) politikaları, veritabanınızdaki verilerin güvenliğini sağlar. Her kullanıcı sadece görmesi gereken verilere erişebilir.

## Nasıl Kullanılır?

### Adım 1: Supabase SQL Editor'ü Açın
1. https://supabase.com adresine gidin
2. Projenizi seçin
3. Sol menüden **SQL Editor** seçin

### Adım 2: Script'i Çalıştırın
1. **New Query** butonuna tıklayın
2. `supabase/COMPLETE_RLS_POLICIES.sql` dosyasının içeriğini kopyalayın
3. SQL Editor'e yapıştırın
4. **Run** butonuna tıklayın (Ctrl+Enter)

### Adım 3: Başarı Mesajını Kontrol Edin
```
========================================
✅ TÜM RLS POLİTİKALARI GÜNCELLENDİ!
========================================
```

## 📋 Politika Özeti

### 👥 USERS (Kullanıcılar)
- ✅ Herkes tüm kullanıcıları görebilir (profil bilgileri için)
- ✅ Kullanıcılar kendi profillerini güncelleyebilir
- ✅ Admin tüm kullanıcıları yönetebilir

### 📚 SUBJECTS (Dersler)
- ✅ Herkes (giriş yapmamış bile) dersleri görebilir
- ✅ Sadece admin ders ekleyebilir/düzenleyebilir/silebilir

### 📖 TOPICS (Konular)
- ✅ Herkes konuları görebilir
- ✅ Sadece admin konu ekleyebilir/düzenleyebilir/silebilir

### ❓ QUESTIONS (Sorular)
- ✅ Herkes soruları görebilir
- ✅ Sadece admin soru ekleyebilir/düzenleyebilir/silebilir

### 📢 ANNOUNCEMENTS (Duyurular)
- ✅ Herkes duyuruları görebilir
- ✅ Sadece admin duyuru ekleyebilir/silebilir

### 📅 CALENDAR_EVENTS (Etkinlikler)
- ✅ Herkes aktif etkinlikleri görebilir
- ✅ Kullanıcılar kendi etkinliklerini yönetebilir
- ✅ Admin tüm etkinlikleri yönetebilir

### 📝 PRACTICE_EXAMS (Deneme Sınavları)
- ✅ Herkes deneme sınavlarını görebilir
- ✅ Sadece admin sınav ekleyebilir/düzenleyebilir/silebilir

### 📔 NOTES (Notlar)
- ✅ Kullanıcılar **SADECE** kendi notlarını görebilir
- ✅ Kullanıcılar kendi notlarını ekleyebilir/düzenleyebilir/silebilir
- ❌ Başkasının notlarını göremez

### 📊 QUIZ_RESULTS (Quiz Sonuçları)
- ✅ Kullanıcılar kendi sonuçlarını görebilir
- ✅ Admin tüm sonuçları görebilir
- ✅ Kullanıcılar yeni sonuç ekleyebilir

### 🚨 QUESTION_REPORTS (Soru Raporları)
- ✅ Kullanıcılar kendi raporlarını görebilir
- ✅ Admin tüm raporları görebilir ve yönetebilir
- ✅ Kullanıcılar yeni rapor oluşturabilir

### 💬 MESSAGES (Mesajlar)
- ✅ Kullanıcılar kendi gönderdiği/aldığı mesajları görebilir
- ✅ Admin tüm mesajları görebilir
- ✅ Kullanıcılar mesaj gönderebilir

## 🔐 Güvenlik Özellikleri

### 1. Veri İzolasyonu
Her kullanıcı sadece kendi verilerine erişebilir (notlar, mesajlar, quiz sonuçları).

### 2. Rol Bazlı Erişim
Admin kullanıcılar tüm verilere erişebilir ve yönetebilir.

### 3. Okuma/Yazma Ayrımı
Bazı tablolarda herkes okuyabilir ama sadece admin yazabilir (dersler, sorular).

### 4. Otomatik Kontrol
Supabase her sorguyu otomatik olarak kontrol eder, yetkisiz erişimi engeller.

## ⚠️ Önemli Notlar

1. **RLS her zaman aktif olmalı** - Tablolarda `ENABLE ROW LEVEL SECURITY` komutu çalıştırılmalı
2. **Auth.uid() kullanımı** - Mevcut kullanıcının ID'sini almak için `auth.uid()` kullanılır
3. **Admin kontrolü** - Admin olup olmadığını kontrol etmek için users tablosuna sorgu atılır
4. **Performans** - RLS politikaları her sorguda çalışır, basit tutulmalı

## 🧪 Test Etme

### Öğrenci Olarak Test:
1. Öğrenci hesabıyla giriş yapın
2. Dersleri görebiliyor musunuz? ✅
3. Soru ekleyebiliyor musunuz? ❌ (Sadece admin)
4. Kendi notlarınızı görebiliyor musunuz? ✅
5. Başkasının notlarını görebiliyor musunuz? ❌

### Admin Olarak Test:
1. Admin hesabıyla giriş yapın
2. Ders ekleyebiliyor musunuz? ✅
3. Soru ekleyebiliyor musunuz? ✅
4. Tüm kullanıcıları görebiliyor musunuz? ✅
5. Tüm mesajları görebiliyor musunuz? ✅

## 🔧 Sorun Giderme

### "permission denied" hatası alıyorsanız:
1. RLS politikalarını yeniden çalıştırın
2. Kullanıcının rolünü kontrol edin (admin mi, student mi?)
3. `auth.uid()` değerinin doğru olduğundan emin olun

### Veriler görünmüyorsa:
1. Console'da SQL sorgularını kontrol edin
2. RLS politikalarının doğru tabloya uygulandığından emin olun
3. `NOTIFY pgrst, 'reload schema'` komutunu çalıştırın

## 📚 Daha Fazla Bilgi

Supabase RLS Dokümantasyonu:
https://supabase.com/docs/guides/auth/row-level-security
