# Testler Gözükmüyor ve 5 Şık Sorunu - Çözüm

## Sorunlar

### 1. Testler Sayfasında Derslere Testler Gözükmüyor
Kullanıcı testler sayfasına gittiğinde derslerin altında testler görünmüyor.

### 2. Sorular 4 Şıklı Gösteriliyor (5 Olması Gerekiyor)
Sorular 5 şıklı olmasına rağmen sadece 4 şık gösteriliyor.

## Çözümler

### Sorun 1: 5 Şık Sorunu - ✅ ÇÖZÜLDÜ

**Kök Neden**: Tüm soru yükleme yerlerinde sadece `option_a, option_b, option_c, option_d` kullanılıyordu, `option_e` eksikti.

**Düzeltilen Dosyalar**:

1. **components/SubjectDetail.tsx**
```typescript
// ÖNCE
options: [q.option_a, q.option_b, q.option_c, q.option_d]

// SONRA
options: [q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].filter(opt => opt !== null && opt !== '')
```

2. **src/App.tsx** (handleTestSelect)
```typescript
// ÖNCE
options: [q.option_a, q.option_b, q.option_c, q.option_d]

// SONRA
options: [q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].filter(opt => opt !== null && opt !== '')
```

3. **src/hooks/useAppState.ts**
```typescript
// ÖNCE
options: [q.option_a, q.option_b, q.option_c, q.option_d]

// SONRA
options: [q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].filter(opt => opt !== null && opt !== '')
```

**Not**: `.filter(opt => opt !== null && opt !== '')` eklendi çünkü bazı sorularda 4 şık, bazılarında 5 şık olabilir.

### Sorun 2: Testler Gözükmüyor - 🔍 ARAŞTIRILIYOR

**Olası Nedenler**:

1. **Veritabanında test yok**
   - `subject_tests` tablosu boş olabilir
   - Testler silinmiş olabilir

2. **RLS (Row Level Security) politikası**
   - Öğrenci kullanıcılar testleri göremiyor olabilir
   - RLS politikası yanlış yapılandırılmış olabilir

3. **Veri tipi uyumsuzluğu**
   - `subject_id` TEXT mi yoksa INTEGER mı?
   - Join işlemi başarısız olabilir

**Debug Adımları**:

1. **Console'u kontrol et**:
   - Browser console'da `✅ Tests loaded for [Ders Adı]: X` mesajını ara
   - Eğer 0 ise veritabanında test yok demektir

2. **SQL sorgusunu çalıştır**:
```bash
# Supabase SQL Editor'de çalıştır
supabase/CHECK_TESTS_EXIST.sql
```

3. **RLS politikalarını kontrol et**:
```sql
-- subject_tests tablosu için SELECT politikası var mı?
SELECT * FROM pg_policies WHERE tablename = 'subject_tests';
```

**Hızlı Çözüm - Test Oluştur**:

Eğer veritabanında test yoksa, `supabase/CHECK_TESTS_EXIST.sql` dosyasını çalıştır. Bu dosya:
- Mevcut testleri listeler
- Yoksa örnek testler oluşturur
- Test soru sayılarını günceller

## Eklenen Debug Logları

### useAppState.ts
```typescript
if (testsError) {
  console.error(`❌ Error loading tests for ${subject.title}:`, testsError);
} else {
  console.log(`✅ Tests loaded for ${subject.title}:`, testsData?.length || 0);
}
```

### TestSelection.tsx
```typescript
if (subject.id === '1') {
  console.log('🔍 Anayasa Hukuku tests:', subject.tests);
  console.log('🔍 Test count:', testCount);
}
```

## Test Senaryosu

### 5 Şık Testi
1. Öğrenci olarak giriş yap
2. Bir derse gir ve "Kendini Dene" butonuna tıkla
3. Soruları kontrol et
4. ✅ 5 şık gösteriliyor mu?

### Testler Testi
1. Ana sayfadan "Testlerim" sekmesine git
2. Bir ders seç (örn: Anayasa Hukuku)
3. Console'u aç (F12)
4. Şunları kontrol et:
   - `✅ Tests loaded for Anayasa Hukuku: X` mesajı var mı?
   - `🔍 Anayasa Hukuku tests: [...]` array'i dolu mu?
   - Test kartları görünüyor mu?

## Veritabanı Kontrolleri

### 1. Testlerin Varlığını Kontrol Et
```sql
SELECT 
    s.title as ders,
    COUNT(st.id) as test_sayisi
FROM subjects s
LEFT JOIN subject_tests st ON st.subject_id = s.id
GROUP BY s.title;
```

### 2. RLS Politikalarını Kontrol Et
```sql
-- subject_tests için SELECT politikası
SELECT * FROM pg_policies 
WHERE tablename = 'subject_tests' 
AND cmd = 'SELECT';
```

### 3. Veri Tipi Kontrolü
```sql
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name IN ('subjects', 'subject_tests')
AND column_name IN ('id', 'subject_id');
```

## Sonraki Adımlar

1. ✅ 5 şık sorunu çözüldü
2. 🔄 Testler sorunu için:
   - Console loglarını kontrol et
   - SQL sorgularını çalıştır
   - RLS politikalarını kontrol et
   - Gerekirse test oluştur

## Olası RLS Politikası Düzeltmesi

Eğer RLS sorunu varsa:

```sql
-- subject_tests için SELECT politikası ekle
CREATE POLICY "Users can view all tests"
ON subject_tests
FOR SELECT
TO authenticated
USING (true);

-- Veya mevcut politikayı güncelle
DROP POLICY IF EXISTS "Users can view all tests" ON subject_tests;
CREATE POLICY "Users can view all tests"
ON subject_tests
FOR SELECT
TO authenticated
USING (true);
```
