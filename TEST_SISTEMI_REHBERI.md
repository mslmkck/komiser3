# Test Sistemi Rehberi

## 📋 Genel Bakış

Yeni test sistemi, her ders için alt testler (Test 1, Test 2, Test 3...) oluşturmanıza olanak tanır. Sorular artık belirli testlere atanabilir.

## 🗄️ Veritabanı Yapısı

### 1. subject_tests Tablosu Oluşturma

Supabase SQL Editor'de şu dosyayı çalıştırın:
```
supabase/CREATE_SUBJECT_TESTS.sql
```

Bu tablo şunları içerir:
- `id`: Test ID (otomatik)
- `subject_id`: Hangi derse ait (subjects tablosuna referans)
- `title`: Test adı (örn: "Test 1", "Test 2")
- `description`: Test açıklaması
- `difficulty`: Zorluk seviyesi (Kolay/Orta/Zor)
- `question_count`: Soru sayısı
- `created_at`, `updated_at`: Zaman damgaları

### 2. questions Tablosuna test_id Kolonu

`questions` tablosuna `test_id` kolonu eklenir. Bu sayede her soru bir teste bağlanabilir.

## 🎯 Kullanım Akışı

### Öğrenci Görünümü

1. **Testlerim** menüsüne tıkla
2. Bir ders seç (örn: Anayasa Hukuku)
3. O dersin testleri listelenir:
   - Test 1 (20 soru)
   - Test 2 (25 soru)
   - Test 3 (30 soru)
4. Bir teste tıkla → Quiz başlar

### Admin Görünümü

#### Test Ekleme:
1. **Testlerim** → Ders seç
2. **"Yeni Test Ekle"** butonuna tıkla
3. Test adını gir (örn: "Test 4")
4. **"Ekle"** butonuna tıkla

#### Soru Ekleme (2 Yol):

**Yol 1: Derslerim → Ders Detay → Sorular Sekmesi**
1. Derslerim → Anayasa Hukuku
2. "Sorular" sekmesine geç
3. "Hangi Teste Eklensin?" dropdown'ından test seç
4. Soruyu doldur ve ekle
5. Soru hem genel havuza hem seçili teste eklenir

**Yol 2: Genel Havuz**
- Test seçmeden soru ekle
- Soru sadece genel havuza eklenir
- Daha sonra teste atanabilir (gelecek özellik)

## 🔄 Veri Akışı

```
Admin Soru Ekler
    ↓
SubjectDetail Component
    ↓
handleAddQuestion()
    ↓
┌─────────────────────────────────┐
│ testId var mı?                  │
├─────────────────────────────────┤
│ EVET → Test'e ekle             │
│ HAYIR → Sadece genel havuza    │
└─────────────────────────────────┘
    ↓
onUpdateSubject()
    ↓
handleUpdateSubject() (useAppHandlers)
    ↓
Supabase'e kaydet
    ↓
Local state güncelle
```

## 📊 Veri Yapısı

### Subject Interface
```typescript
interface Subject {
  id: string;
  title: string;
  // ... diğer alanlar
  tests?: SubjectTest[];  // Yeni!
  questions?: Question[]; // Genel havuz
}
```

### SubjectTest Interface
```typescript
interface SubjectTest {
  id: number;
  title: string;
  description?: string;
  questionCount: number;
  questions: Question[];
  isSolved?: boolean;
  lastScore?: number;
  difficulty?: 'Kolay' | 'Orta' | 'Zor';
}
```

### Question Interface
```typescript
interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subjectId?: string;
  testId?: number;  // Yeni! Hangi teste ait
}
```

## ✅ Yapılması Gerekenler

### Supabase Kurulumu:
1. ✅ `CREATE_SUBJECT_TESTS.sql` dosyasını çalıştır
2. ✅ RLS politikalarını kontrol et
3. ✅ Realtime'ı etkinleştir

### Test Etme:
1. Admin olarak giriş yap
2. Testlerim → Anayasa Hukuku
3. "Yeni Test Ekle" → "Test 4" ekle
4. Derslerim → Anayasa Hukuku → Sorular
5. Test 4'ü seç ve soru ekle
6. Testlerim'e dön, Test 4'te soru olduğunu gör
7. Öğrenci olarak giriş yap ve testi çöz

## 🐛 Bilinen Sorunlar ve Çözümler

### Sorun 1: Test ekleniyor ama görünmüyor
**Çözüm:** Browser console'u aç, hata mesajlarını kontrol et. Muhtemelen Supabase tablosu oluşturulmamıştır.

### Sorun 2: Soru ekleniyor ama teste gitmiyor
**Çözüm:** Test seçimini kontrol et. Dropdown'dan test seçilmeli.

### Sorun 3: Dashboard'da soru sayıları yanlış
**Çözüm:** `questionCount` artık `tests` içindeki sorulardan hesaplanmalı. Dashboard component'ini güncelle.

## 🚀 Gelecek Özellikler

- [ ] Soruları testler arası taşıma
- [ ] Toplu soru ekleme
- [ ] Test önizleme
- [ ] Test istatistikleri
- [ ] Soru havuzundan teste sürükle-bırak

## 📝 Notlar

- Her test bağımsızdır
- Bir soru birden fazla teste eklenemez (şimdilik)
- Test silme cascade delete yapar (sorular da silinir)
- Genel havuzdaki sorular teste atanmamış sorulardır
