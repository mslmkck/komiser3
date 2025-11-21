# 🧪 Test Rehberi

## Sorunları Tespit Etmek İçin:

### 1. Browser Console'u Aç
- **F12** tuşuna bas
- **Console** sekmesine git

### 2. Admin Olarak Test Et

1. Admin hesabıyla giriş yap
2. Bir ders ekle veya güncelle
3. Console'da şunları ara:
   ```
   🔄 Updating subject: ...
   ✅ Subject updated in Supabase
   ```

**Eğer hata görürsen:**
- ❌ Kırmızı hata mesajını kopyala
- Bana gönder

### 3. Öğrenci Olarak Test Et

1. Öğrenci hesabıyla giriş yap
2. Console'da şunları ara:
   ```
   🔄 Loading subjects...
   ✅ Subjects loaded: 8
   ✅ Subjects set to state: 8
   ```

**Eğer 0 görürsen:**
- Supabase'den veri çekilemiyor
- Console'daki hata mesajını kopyala

### 4. Supabase'i Kontrol Et

Supabase Dashboard → Table Editor → subjects

- Admin'in eklediği ders var mı?
- Varsa: RLS sorunu
- Yoksa: Insert sorunu

---

## 🔍 Olası Sorunlar:

### Sorun 1: Admin ekliyor ama Supabase'e gitmiyor
**Çözüm:** Console'da "❌ Supabase update error" ara

### Sorun 2: Supabase'de var ama öğrenci göremiyor
**Çözüm:** RLS politikası sorunu, `BASIT_COZUM.sql` tekrar çalıştır

### Sorun 3: Sayfa yenilenince logout oluyor
**Çözüm:** Session kontrol kodu eklendi, artık düzeldi

---

## 📝 Bana Gönder:

1. Console'daki tüm log'ları (🔄 ve ❌ olanlar)
2. Supabase'de subjects tablosunda kaç satır var?
3. Hangi hesapla giriş yaptın? (admin/öğrenci)

---

**Console'u aç ve test et!** 🔍
