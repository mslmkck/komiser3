# 🚀 GitHub'a Yükleme Rehberi

## ✅ Son Kontroller

### 1. Dosya Kontrolü
```bash
# .env.local commit edilmemeli
git status | grep .env.local
# Sonuç: Boş olmalı
```

### 2. Build Testi
```bash
npm run build
# Hata olmamalı
```

### 3. TypeScript Kontrolü
```bash
npx tsc --noEmit
# Type hataları olabilir ama çalışmayı engellemez
```

## 📋 Yükleme Adımları

### 1. Git Repository Oluştur (İlk Kez)

```bash
# Git başlat
git init

# Remote ekle
git remote add origin https://github.com/mslmkck/komiser2.git

# Veya SSH ile:
git remote add origin git@github.com:mslmkck/komiser2.git
```

### 2. Dosyaları Hazırla

```bash
# Tüm dosyaları ekle
git add .

# .env.local'in eklenmediğinden emin ol
git status

# Eğer .env.local listede görünüyorsa:
git rm --cached .env.local
git add .gitignore
```

### 3. Commit

```bash
git commit -m "feat: Initial release v1.0.0

✨ Yeni Özellikler:
- Bildirim sistemi (zil ikonu çalışıyor)
- Okunmamış mesaj sayısı gösterimi
- Çalışan arama sistemi (ders, konu, test)
- Test sistemi (alt testler, soru ekleme)
- Mobil uyumlu tasarım

🔐 Güvenlik:
- Environment variables düzenlendi
- Hassas bilgiler kaldırıldı
- Security documentation eklendi

📚 Dokümantasyon:
- README, SECURITY, CONTRIBUTING, DEPLOYMENT
- Kapsamlı kurulum rehberleri
- API dokümantasyonu

🐛 Düzeltmeler:
- Test soruları kalıcılık sorunu
- Mobil scroll sorunları
- UI/UX iyileştirmeleri"
```

### 4. Push

```bash
# Main branch'e push
git push -u origin main

# Veya ilk kez ise:
git branch -M main
git push -u origin main
```

## 🏷️ Release Oluşturma

### GitHub Web Interface'den:

1. Repository'ye git
2. "Releases" → "Create a new release"
3. Tag: `v1.0.0`
4. Title: `🎉 Initial Release - v1.0.0`
5. Description:

```markdown
# 🎓 Komiser Yardımcılığı Eğitim Platformu v1.0.0

İlk stabil sürüm yayınlandı! 🎉

## ✨ Özellikler

### Öğrenci Özellikleri
- 📚 Ders ve konu yönetimi
- 📝 İnteraktif quiz sistemi
- 📊 Detaylı istatistikler
- 📅 Takvim ve etkinlik takibi
- 💬 Admin ile mesajlaşma
- 🔍 Gelişmiş arama

### Admin Özellikleri
- 📚 İçerik yönetimi (ders, konu, soru)
- 📝 Test oluşturma ve düzenleme
- 👥 Öğrenci performans takibi
- 📢 Bildirim sistemi
- 📊 Detaylı raporlama

### Teknik Özellikler
- ⚡ Realtime güncellemeler
- 🎨 Modern ve responsive UI
- 🔐 Güvenli (Supabase RLS)
- 📱 Mobil uyumlu
- 🌙 Dark mode

## 📦 Kurulum

Detaylı kurulum için [README.md](README.md) dosyasına bakın.

## 🔐 Güvenlik

Güvenlik politikaları için [SECURITY.md](SECURITY.md) dosyasına bakın.

## 🤝 Katkıda Bulunma

Katkı rehberi için [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına bakın.

## 📝 Changelog

Tüm değişiklikler için [CHANGELOG.md](CHANGELOG.md) dosyasına bakın.
```

6. "Publish release" tıkla

## 🔄 Güncellemeler İçin

```bash
# Değişiklikleri ekle
git add .

# Commit
git commit -m "feat: Add new feature"

# Push
git push origin main
```

## 🌿 Branch Stratejisi (Önerilen)

```bash
# Development branch
git checkout -b develop

# Feature branch
git checkout -b feature/new-feature

# Değişiklikleri yap
git add .
git commit -m "feat: Add new feature"

# Develop'a merge
git checkout develop
git merge feature/new-feature

# Main'e merge (production)
git checkout main
git merge develop
git push origin main
```

## 📊 GitHub Actions

`.github/workflows/security-check.yml` otomatik çalışacak:
- npm audit
- Secret kontrolü
- .env.local kontrolü
- .gitignore kontrolü

## 🔍 Kontrol Listesi

- [ ] `.env.local` commit edilmedi
- [ ] `node_modules` commit edilmedi
- [ ] Build başarılı
- [ ] README güncel
- [ ] CHANGELOG güncel
- [ ] Commit mesajları anlamlı
- [ ] Remote repository ayarlandı
- [ ] Push başarılı
- [ ] GitHub Actions çalışıyor
- [ ] Release oluşturuldu

## 🆘 Sorun Giderme

### .env.local commit edildi

```bash
# History'den kaldır
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env.local" \
  --prune-empty --tag-name-filter cat -- --all

# Force push
git push origin --force --all
```

### Büyük dosya hatası

```bash
# Git LFS kullan
git lfs install
git lfs track "*.psd"
git add .gitattributes
git commit -m "chore: Add Git LFS"
```

### Merge conflict

```bash
# Conflict'i çöz
git status
# Dosyaları düzenle
git add .
git commit -m "fix: Resolve merge conflict"
```

## 📞 Yardım

- GitHub Issues: Sorun bildirimi
- GitHub Discussions: Genel sorular
- Email: [your-email@example.com]

---

**Başarılar! 🚀**
