# Sorun: Test Soruları Sayfa Yenilemede Kayboluyor

## 🐛 Sorunun Nedeni

Sorular Supabase'e kaydediliyordu ama `test_id` alanı eksik veya yanlış kaydediliyordu. Bu yüzden sayfa yenilendiğinde sorular teste bağlanamıyordu.

## ✅ Yapılan Düzeltmeler

### 1. handleUpdateSubject (SubjectDetail'den soru eklerken)
**Önceki Kod:**
```typescript
const questionsToInsert = updatedSubject.questions.map(q => ({
  subject_id: updatedSubject.id.toString(),
  text: q.text,
  options: JSON.stringify(q.options),
  correct_answer: q.correctAnswer,
  explanation: q.explanation
}));
```

**Yeni Kod:**
```typescript
const questionsToInsert = updatedSubject.questions.map(q => ({
  subject_id: updatedSubject.id.toString(),
  test_id: q.testId ? parseInt(q.testId.toString()) : null, // ✅ Test ID eklendi
  text: q.text,
  options: JSON.stringify(q.options),
  correct_answer: q.correctAnswer,
  explanation: q.explanation || ''
}));
```

### 2. handleUpdateTest (TestDetail'den soru eklerken)
**Önceki Kod:**
```typescript
test_id: updatedTest.id.toString(), // ❌ String olarak kaydediyordu
```

**Yeni Kod:**
```typescript
test_id: parseInt(updatedTest.id), // ✅ Integer olarak kaydediyor
```

### 3. Debug Log'ları Eklendi

**handleUpdateTest:**
- Kaç soru ekleniyor gösteriliyor
- Insert işlemi başarılı mı kontrol ediliyor
- Hata mesajları detaylı

**loadSubjects:**
- Her test için kaç soru yüklendiği gösteriliyor
- Yükleme hataları loglanıyor

## 🔍 Debug SQL Sorguları

`supabase/DEBUG_TEST_QUESTIONS.sql` dosyasını Supabase SQL Editor'de çalıştırarak:

1. Testleri listele
2. Test_id olan soruları listele
3. Test_id kolonunun veri tipini kontrol et
4. Her test için gerçek soru sayısını say

## 🧪 Test Adımları

### Senaryo 1: SubjectDetail'den Soru Ekleme
1. Admin giriş yap
2. Derslerim → Anayasa Hukuku
3. Sorular sekmesi
4. "Hangi Teste Eklensin?" → Test 5 seç
5. Soru ekle
6. Browser Console'u aç:
   ```
   ✅ Questions updated: 1
   ```
7. Sayfayı yenile
8. Testlerim → Anayasa Hukuku → Test 5
9. Soru görünmeli ✅

### Senaryo 2: TestDetail'den Soru Ekleme
1. Admin giriş yap
2. Testlerim → Anayasa Hukuku
3. Test 5 → Düzenle (kalem ikonu)
4. Soru ekle
5. Browser Console'u aç:
   ```
   📝 Inserting questions: [...]
   ✅ Questions inserted: 1
   ```
6. Sayfayı yenile
7. Testlerim → Anayasa Hukuku → Test 5
8. Soru görünmeli ✅

## 🔧 Eğer Hala Sorun Varsa

### 1. Browser Console'u Kontrol Et
```javascript
// Hata mesajları var mı?
❌ Questions insert error: ...
❌ Error loading questions for test X: ...
```

### 2. Supabase'de Kontrol Et
```sql
-- Test 5'in ID'sini bul
SELECT id, title FROM subject_tests WHERE title = 'Test 5';

-- Test 5'e ait soruları listele (ID'yi değiştir)
SELECT id, text, test_id, subject_id 
FROM questions 
WHERE test_id = 5; -- Test ID'yi buraya yaz

-- Eğer test_id NULL ise sorun var
```

### 3. Veri Tipini Kontrol Et
```sql
SELECT column_name, data_type 
FROM information_schema.columns
WHERE table_name = 'questions' 
AND column_name = 'test_id';

-- Sonuç: data_type = 'bigint' olmalı
```

### 4. Manuel Düzeltme (Gerekirse)
Eğer eski sorular test_id olmadan kaydedildiyse:
```sql
-- Belirli bir teste soruları manuel ata
UPDATE questions 
SET test_id = 5 
WHERE subject_id = '1' 
AND test_id IS NULL 
LIMIT 10;
```

## 📊 Beklenen Davranış

### Soru Ekleme Akışı:
```
Admin Soru Ekler
    ↓
handleAddQuestion() veya TestDetail
    ↓
Question object oluşturulur (testId dahil)
    ↓
handleUpdateSubject() veya handleUpdateTest()
    ↓
Supabase'e INSERT
    - subject_id: "1"
    - test_id: 5 (integer)
    - text: "Soru metni"
    - options: "[...]"
    - correct_answer: 2
    - explanation: "..."
    ↓
✅ Kaydedildi
```

### Soru Yükleme Akışı:
```
Sayfa Yenilenir
    ↓
loadSubjects()
    ↓
Her subject için:
    ↓
    testsData yükle
    ↓
    Her test için:
        ↓
        SELECT * FROM questions WHERE test_id = X
        ↓
        testQuestionsData
        ↓
        questions array'e ekle
    ↓
✅ Test soruları ile birlikte yüklendi
```

## 🎯 Sonuç

Artık:
- ✅ SubjectDetail'den eklenen sorular test_id ile kaydediliyor
- ✅ TestDetail'den eklenen sorular test_id ile kaydediliyor
- ✅ Sayfa yenilendiğinde sorular yükleniyor
- ✅ Console'da detaylı log'lar var

Eğer hala sorun varsa, browser console'daki log'ları ve Supabase'deki veriyi kontrol edin!
