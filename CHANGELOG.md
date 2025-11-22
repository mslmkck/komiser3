# Changelog

Tüm önemli değişiklikler bu dosyada belgelenecektir.

## [1.0.0] - 2024-11-22

### ✨ Yeni Özellikler

#### 🔔 Bildirim Sistemi
- Zil ikonu artık çalışıyor
- Bildirim dropdown menüsü eklendi
- Okunmamış bildirim sayısı gösteriliyor
- Bildirimleri temizleme özelliği
- Bildirim türlerine göre renk kodlaması (Sınav/Sistem/İçerik)

#### 💬 Mesajlaşma
- Yardım Merkezi menüsünde okunmamış mesaj sayısı
- Kırmızı badge ile görsel bildirim
- Gerçek zamanlı mesaj sayısı güncelleme

#### 🔍 Arama Sistemi
- Üst bar'da çalışan arama özelliği
- Ders, konu, test ve deneme sınavlarında arama
- Anlık arama sonuçları (dropdown)
- Arama sonuçlarına tıklayarak direkt erişim
- Görsel kategori ikonları

#### 📝 Test Sistemi
- Her ders için alt testler (Test 1, Test 2, Test 3...)
- Test içine soru ekleme özelliği
- Test detay sayfası (admin için)
- Soru ekleme/silme/düzenleme
- Test soruları Supabase'de kalıcı

#### 🎨 UI/UX İyileştirmeleri
- Mobil menü otomatik kapanma
- iPhone scroll sorunları düzeltildi
- Konu tamamlama butonu iyileştirildi
- Açıklama alanı opsiyonel yapıldı
- Dark mode desteği geliştirildi

### 🔐 Güvenlik

- Environment variables düzenlendi
- Hassas bilgiler koddan kaldırıldı
- .gitignore güncellendi
- SECURITY.md eklendi
- GitHub Actions security check eklendi

### 📚 Dokümantasyon

- README.md güncellendi
- SECURITY.md oluşturuldu
- CONTRIBUTING.md eklendi
- DEPLOYMENT.md eklendi
- TEST_SISTEMI_REHBERI.md eklendi

### 🐛 Düzeltmeler

- Test soruları sayfa yenilemede kaybolma sorunu çözüldü
- Test ekleme sonrası UI güncelleme sorunu düzeltildi
- Supabase test_id veri tipi sorunu çözüldü
- Mobil scroll sorunları düzeltildi
- Header sticky positioning düzeltildi

### 🔧 Teknik İyileştirmeler

- TypeScript tip tanımlamaları iyileştirildi
- Supabase RLS politikaları güncellendi
- Realtime subscription'lar optimize edildi
- Component yapısı iyileştirildi
- State management düzenlendi

### 📦 Bağımlılıklar

- React 19
- TypeScript
- Tailwind CSS
- Supabase
- Lucide React
- Recharts

---

## Gelecek Sürümler

### [1.1.0] - Planlanan

- [ ] Soru havuzundan teste sürükle-bırak
- [ ] Toplu soru ekleme
- [ ] Test önizleme
- [ ] Test istatistikleri
- [ ] Öğrenci performans grafikleri
- [ ] Email bildirimleri
- [ ] Push notifications
- [ ] Offline mode
- [ ] PWA özellikleri

### [1.2.0] - Planlanan

- [ ] Video ders desteği
- [ ] PDF döküman yükleme
- [ ] Canlı ders özelliği
- [ ] Forum/Tartışma alanı
- [ ] Rozet sistemi
- [ ] Liderlik tablosu
- [ ] Sosyal özellikler

---

**Notasyon:**
- ✨ Yeni özellik
- 🐛 Bug düzeltmesi
- 🔐 Güvenlik
- 📚 Dokümantasyon
- 🔧 Teknik iyileştirme
- 💬 Mesajlaşma
- 🔍 Arama
- 🔔 Bildirim
