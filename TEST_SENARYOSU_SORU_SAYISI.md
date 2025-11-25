# Test Senaryosu - Soru Sayısı Düzeltmesi

## Test Adımları

### Senaryo 1: Ders Detay Sayfası - Soru Sayısı Gösterimi

1. **Öğrenci olarak giriş yap**
2. **Anayasa Hukuku dersine tıkla**
3. **Kontrol Et**:
   - ✅ Sağ üstteki "Soru" kutusunda doğru sayı gösteriliyor mu? (9 olmalı)
   - ✅ "Kendini Dene" bölümünde "Bu konuyla ilgili hazırlanan X adet soruyu..." yazısında doğru sayı var mı?

### Senaryo 2: Kendini Dene Butonu

1. **Ders detay sayfasındayken**
2. **"Sınavı Başlat" butonuna tıkla**
3. **Kontrol Et**:
   - ✅ Buton tıklanabilir mi? (Eğer soru varsa)
   - ✅ Sorular yükleniyor mu?
   - ✅ Quiz ekranı açılıyor mu?
   - ✅ Doğru sayıda soru gösteriliyor mu? (9 soru)

### Senaryo 3: Test Seçimi - Anayasa Hukuku

1. **Ana sayfadan "Testlerim" sekmesine git**
2. **Anayasa Hukuku dersini seç**
3. **Kontrol Et**:
   - ✅ Test listesinde kaç test var?
   - ✅ Her testin altında doğru soru sayısı gösteriliyor mu?
   - ✅ "1 Test 2 Soru" yerine doğru bilgi gösteriliyor mu?

### Senaryo 4: Test Başlatma

1. **Test listesinden bir test seç**
2. **"Teste Başla" butonuna tıkla**
3. **Kontrol Et**:
   - ✅ Test soruları yükleniyor mu?
   - ✅ Quiz ekranı açılıyor mu?
   - ✅ Doğru sayıda soru gösteriliyor mu?

### Senaryo 5: Admin Modu

1. **Admin olarak giriş yap**
2. **Bir derse gir**
3. **Kontrol Et**:
   - ✅ Soru Bankası sekmesinde doğru soru sayısı gösteriliyor mu?
   - ✅ Yeni soru eklendiğinde sayı güncelleniyor mu?

## Beklenen Sonuçlar

### Önce (Sorunlu Durum)
- ❌ Ders detayında soru sayısı: 0
- ❌ "Kendini Dene" tıklandığında: 9 soru çıkıyor
- ❌ Test listesinde: 1 test 2 soru gösteriyordu
- ❌ Tutarsızlık vardı

### Sonra (Düzeltilmiş Durum)
- ✅ Ders detayında soru sayısı: 9 (doğru)
- ✅ "Kendini Dene" tıklandığında: 9 soru çıkıyor (tutarlı)
- ✅ Test listesinde: Doğru test ve soru sayıları gösteriliyor
- ✅ Tüm yerler tutarlı

## Teknik Detaylar

### Değişen Dosyalar
1. `components/SubjectDetail.tsx`
   - Soru sayısı gösterimi düzeltildi
   - Loading state eklendi
   - "Kendini Dene" butonu iyileştirildi

2. `src/App.tsx`
   - `handleTestSelect` fonksiyonu async yapıldı
   - Test soruları otomatik yükleniyor

3. `components/TestSelection.tsx`
   - Interface güncellendi (async support)

### Veri Akışı

```
Veritabanı (questions tablosu)
    ↓
useAppState.ts (questionCount = COUNT(*))
    ↓
Subject.questionCount (gerçek sayı)
    ↓
UI Gösterimi (tutarlı)
```

### Lazy Loading Mantığı

```
Öğrenci ders detayına girdiğinde:
1. subject.questionCount gösterilir (hızlı)
2. Arka planda subject.questions yüklenir (lazy)
3. "Kendini Dene" tıklandığında sorular hazır
```

## Olası Sorunlar ve Çözümleri

### Sorun: Sorular yüklenmiyor
**Çözüm**: Console'da `🔄 Loading questions for student...` mesajını kontrol et

### Sorun: Test soruları boş
**Çözüm**: 
1. Veritabanında `test_id` alanını kontrol et
2. `supabase/CHECK_QUESTION_COUNT_ISSUE.sql` dosyasını çalıştır

### Sorun: Soru sayısı hala 0 gösteriyor
**Çözüm**:
1. `subject_tests` tablosunda `question_count` alanını güncelle:
```sql
UPDATE subject_tests 
SET question_count = (
    SELECT COUNT(*) FROM questions WHERE test_id = subject_tests.id
);
```

2. `subjects` tablosunda `question_count` alanını güncelle:
```sql
UPDATE subjects 
SET question_count = (
    SELECT COUNT(*) FROM questions WHERE subject_id = subjects.id
);
```
