# İstatistiklerim Sayfası

## Genel Bakış

"Performansım" sayfası kaldırıldı ve yerine daha detaylı "İstatistiklerim" sayfası eklendi.

## Özellikler

### 1. Ana İstatistik Kartları
- **Çözülen Soru**: Toplam çözülen soru sayısı
- **Başarı Oranı**: Ortalama doğru cevap yüzdesi
- **Günlük Performans**: Bugün çözülen soru sayısı
- **Tamamlanan Ders**: %80 ve üzeri ilerleme kaydedilen ders sayısı

### 2. Haftalık Aktivite Detayı
- Son 7 günün günlük aktivitesi
- Her gün için çözülen soru sayısı
- Görsel progress bar'lar
- Haftalık ortalama hesaplama
- Bugünkü aktivite vurgulama

### 3. Ders Bazlı İlerleme
- Her ders için ayrı ilerleme yüzdesi
- Renkli progress bar'lar
- Ders renklerine göre görselleştirme
- Scroll edilebilir liste

### 4. Son Aktiviteler
- Son 6 aktivite grid layout'ta
- Quiz sonuçları ve tamamlanan konular
- Tarih ve saat bilgisi
- Başarı puanı gösterimi

## Veritabanı Yapısı

### Kullanılan Tablolar
1. `quiz_results` - Quiz sonuçları
2. `topic_progress` - Konu tamamlama durumu
3. `subjects` - Ders bilgileri
4. `users` - Kullanıcı bilgileri

### Oluşturulan View'lar

#### 1. user_statistics
Kullanıcının genel istatistiklerini toplar:
```sql
SELECT * FROM user_statistics WHERE user_id = auth.uid();
```

Dönen Alanlar:
- `total_questions_solved`: Toplam çözülen soru
- `total_correct_answers`: Toplam doğru cevap
- `success_rate`: Başarı oranı (%)
- `total_quizzes`: Toplam quiz sayısı
- `completed_topics`: Tamamlanan konu sayısı
- `today_questions`: Bugün çözülen soru
- `week_questions`: Bu hafta çözülen soru

#### 2. weekly_activity
Son 7 günün günlük aktivitesini gösterir:
```sql
SELECT day_name, questions_count 
FROM weekly_activity 
WHERE user_id = auth.uid()
ORDER BY activity_date;
```

#### 3. subject_progress
Ders bazlı ilerlemeyi gösterir:
```sql
SELECT subject_title, progress_percentage, completed_topics
FROM subject_progress 
WHERE user_id = auth.uid();
```

### Yardımcı Fonksiyonlar

#### check_daily_goal()
Günlük hedef kontrolü yapar:
```sql
SELECT * FROM check_daily_goal(50); -- 50 soru hedefi
```

Dönen Alanlar:
- `achieved`: Hedefe ulaşıldı mı (boolean)
- `today_count`: Bugün çözülen soru sayısı
- `remaining`: Hedefe kalan soru sayısı
- `percentage`: Hedefe ulaşma yüzdesi

## Kurulum

### 1. SQL Dosyasını Çalıştır
Supabase SQL Editor'de `supabase/STATISTICS_VIEW_SETUP.sql` dosyasını çalıştırın.

### 2. İndeksleri Kontrol Et
Performans için gerekli indeksler otomatik oluşturulur:
- `idx_quiz_results_user_date`
- `idx_quiz_results_subject`
- `idx_topic_progress_user_subject`
- `idx_topic_progress_completed`

### 3. RLS Politikalarını Kontrol Et
View'lar için `security_invoker = true` ayarı yapılmıştır.

## Kod Değişiklikleri

### 1. types.ts
```typescript
// ÖNCE
PERFORMANCE = 'PERFORMANCE'

// SONRA
STATISTICS = 'STATISTICS'
```

### 2. App.tsx
```typescript
// ÖNCE
import PerformanceView from '../components/PerformanceView';
case ViewState.PERFORMANCE:
  return <PerformanceView ... />;

// SONRA
import StatisticsView from '../components/StatisticsView';
case ViewState.STATISTICS:
  return <StatisticsView ... />;
```

### 3. Sidebar.tsx
```typescript
// ÖNCE
{ id: ViewState.PERFORMANCE, label: 'Performansım', icon: TrendingUp }

// SONRA
{ id: ViewState.STATISTICS, label: 'İstatistiklerim', icon: TrendingUp }
```

### 4. Dashboard.tsx
```typescript
// ÖNCE
onClick={() => setView(ViewState.PERFORMANCE)}
<p>Performansım →</p>

// SONRA
onClick={() => setView(ViewState.STATISTICS)}
<p>İstatistiklerim →</p>
```

## Veri Akışı

```
useAppState.ts
  ↓
loadUserStats()
  ↓
Supabase Query (quiz_results, topic_progress)
  ↓
userStats state
  ↓
StatisticsView component
  ↓
Görselleştirme
```

## Test

1. Giriş yapın
2. Sidebar'dan "İstatistiklerim" butonuna tıklayın
3. Şunları kontrol edin:
   - ✅ 4 istatistik kartı görünüyor mu?
   - ✅ Haftalık aktivite grafiği çalışıyor mu?
   - ✅ Ders bazlı ilerleme gösteriliyor mu?
   - ✅ Son aktiviteler listeleniyor mu?

## Performans

- View'lar kullanılarak sorgu sayısı azaltıldı
- İndeksler ile sorgu hızı artırıldı
- Lazy loading ile büyük listeler optimize edildi
- Responsive tasarım ile mobil uyumluluk sağlandı

## Gelecek Geliştirmeler

- [ ] Aylık ve yıllık istatistikler
- [ ] Hedef belirleme ve takip
- [ ] Karşılaştırmalı analiz (diğer öğrencilerle)
- [ ] PDF rapor oluşturma
- [ ] Grafik türü seçenekleri
- [ ] Özel tarih aralığı filtreleme
