# Katkıda Bulunma Rehberi

Projeye katkıda bulunmak istediğiniz için teşekkürler! 🎉

## 🚀 Başlarken

1. **Repository'yi fork edin**
2. **Clone edin:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/komiser2.git
   cd komiser2
   ```
3. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```
4. **Environment variables ayarlayın:**
   ```bash
   cp .env.example .env.local
   # .env.local dosyasını kendi Supabase bilgilerinizle doldurun
   ```

## 📝 Geliştirme Süreci

### 1. Branch Oluşturma

```bash
git checkout -b feature/amazing-feature
# veya
git checkout -b fix/bug-fix
# veya
git checkout -b docs/update-readme
```

Branch isimlendirme:
- `feature/` - Yeni özellikler
- `fix/` - Bug düzeltmeleri
- `docs/` - Dokümantasyon
- `refactor/` - Code refactoring
- `test/` - Test eklemeleri

### 2. Kod Yazma

**Kod Standartları:**
- TypeScript kullanın
- ESLint kurallarına uyun
- Anlamlı değişken isimleri kullanın
- Yorum satırları ekleyin (gerektiğinde)

**Component Yapısı:**
```typescript
// ✅ DOĞRU
interface MyComponentProps {
  title: string;
  onAction: () => void;
}

const MyComponent: React.FC<MyComponentProps> = ({ title, onAction }) => {
  // Component logic
  return <div>{title}</div>;
};

export default MyComponent;
```

### 3. Commit Mesajları

Conventional Commits formatını kullanın:

```bash
feat: Add new quiz feature
fix: Resolve login issue
docs: Update README
style: Format code
refactor: Simplify authentication logic
test: Add unit tests for Dashboard
chore: Update dependencies
```

**Örnekler:**
```bash
git commit -m "feat: Add dark mode toggle"
git commit -m "fix: Resolve mobile menu not closing"
git commit -m "docs: Add API documentation"
```

### 4. Test Etme

Değişikliklerinizi test edin:

```bash
# Development server
npm run dev

# Build test
npm run build

# Type check
npm run type-check
```

### 5. Push ve Pull Request

```bash
git push origin feature/amazing-feature
```

GitHub'da Pull Request oluşturun:
- Açıklayıcı başlık yazın
- Değişiklikleri detaylı açıklayın
- İlgili issue'ları bağlayın (#123)
- Screenshot ekleyin (UI değişiklikleri için)

## 🔒 Güvenlik

- **ASLA** API anahtarlarını commit etmeyin
- **ASLA** şifreleri hard-code etmeyin
- `.env.local` dosyasını commit etmeyin
- Hassas bilgileri log'lamayın

## 📋 Pull Request Checklist

- [ ] Kod TypeScript standartlarına uygun
- [ ] Yeni özellikler dokümante edilmiş
- [ ] Değişiklikler test edilmiş
- [ ] Commit mesajları anlamlı
- [ ] `.env.local` commit edilmemiş
- [ ] Conflict yok
- [ ] Build başarılı

## 🎨 UI/UX Kuralları

- Tailwind CSS kullanın
- Responsive tasarım (mobile-first)
- Dark mode desteği
- Accessibility (a11y) standartları
- Tutarlı spacing ve typography

## 🐛 Bug Raporu

Bug bulduysanız:

1. **Issue açın** - Detaylı açıklama ile
2. **Adımları yazın** - Hatayı tekrar üretme
3. **Screenshot ekleyin** - Görsel kanıt
4. **Environment bilgisi** - Browser, OS, vb.

## 💡 Özellik Önerisi

Yeni özellik önerisi için:

1. **Issue açın** - "Feature Request" etiketi ile
2. **Kullanım senaryosu** - Neden gerekli?
3. **Mockup/Sketch** - Varsa görsel
4. **Alternatifler** - Başka çözümler düşündünüz mü?

## 📚 Dokümantasyon

Dokümantasyon katkıları çok değerlidir:

- README güncellemeleri
- API dokümantasyonu
- Kullanım örnekleri
- Tutorial'lar
- Çeviri (i18n)

## 🤝 Code Review

Pull Request'iniz review edilecektir:

- Yapıcı geri bildirim beklenir
- Değişiklik istekleri olabilir
- Sabırlı olun, review zaman alabilir

## 📞 İletişim

Sorularınız için:
- GitHub Issues
- GitHub Discussions
- Email: [your-email@example.com]

## 🙏 Teşekkürler

Katkılarınız için teşekkür ederiz! Her katkı, projeyi daha iyi hale getirir.

---

**Mutlu kodlamalar!** 🚀
