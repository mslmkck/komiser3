# Güvenlik Politikası

## 🔐 Güvenlik Önlemleri

Bu proje aşağıdaki güvenlik önlemlerini içerir:

### 1. Kimlik Doğrulama
- ✅ Supabase Auth ile güvenli kimlik doğrulama
- ✅ JWT token tabanlı oturum yönetimi
- ✅ Şifre hash'leme (bcrypt)
- ✅ Email doğrulama desteği

### 2. Yetkilendirme
- ✅ Row Level Security (RLS) politikaları
- ✅ Role-based access control (Admin/Student)
- ✅ API endpoint koruması
- ✅ Client-side route guards

### 3. Veri Güvenliği
- ✅ SQL injection koruması (Supabase parametreli sorgular)
- ✅ XSS koruması (React otomatik escape)
- ✅ CSRF koruması
- ✅ Hassas verilerin şifrelenmesi

### 4. Environment Variables
- ✅ API anahtarları `.env.local` dosyasında
- ✅ `.env.local` dosyası `.gitignore`'da
- ✅ `.env.example` ile şablon sağlanıyor
- ⚠️ **ASLA** gerçek API anahtarlarını commit etmeyin!

## 🚨 Güvenlik Açığı Bildirimi

Eğer bir güvenlik açığı keşfederseniz, lütfen:

1. **Public issue açmayın** - Güvenlik açıkları herkese açık olmamalı
2. **Email gönderin:** [your-email@example.com]
3. Aşağıdaki bilgileri ekleyin:
   - Açığın detaylı açıklaması
   - Tekrar üretme adımları
   - Potansiyel etki
   - Önerilen çözüm (varsa)

## ✅ Güvenli Deployment Kontrol Listesi

Projeyi production'a almadan önce:

- [ ] `.env.local` dosyası commit edilmemiş
- [ ] Gerçek API anahtarları kullanılıyor (placeholder değil)
- [ ] Supabase RLS politikaları aktif
- [ ] Admin hesabı güçlü şifre ile oluşturulmuş
- [ ] CORS ayarları yapılandırılmış
- [ ] Rate limiting aktif
- [ ] HTTPS kullanılıyor
- [ ] Error mesajları hassas bilgi içermiyor
- [ ] Logging yapılandırılmış
- [ ] Backup stratejisi var

## 🔒 Supabase Güvenlik Ayarları

### RLS Politikaları

Tüm tablolar için RLS aktif olmalı:

```sql
-- Örnek: subjects tablosu
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

-- Herkes okuyabilir
CREATE POLICY "Anyone can view subjects"
  ON subjects FOR SELECT
  USING (true);

-- Sadece admin ekleyebilir
CREATE POLICY "Only admins can insert subjects"
  ON subjects FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );
```

### API Anahtarları

- **Anon Key:** Client-side'da kullanılır, RLS ile korunur
- **Service Role Key:** ASLA client-side'da kullanmayın!
- **JWT Secret:** Güvenli bir yerde saklayın

## 📚 Güvenlik Best Practices

### Frontend
```typescript
// ✅ DOĞRU: Environment variable kullan
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

// ❌ YANLIŞ: Hard-coded API key
const supabaseUrl = "https://xxxxx.supabase.co";
```

### Backend
```typescript
// ✅ DOĞRU: Parametreli sorgu
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId);

// ❌ YANLIŞ: String concatenation
const query = `SELECT * FROM users WHERE id = '${userId}'`;
```

### Şifre Yönetimi
```typescript
// ✅ DOĞRU: Supabase Auth kullan
await supabase.auth.signUp({ email, password });

// ❌ YANLIŞ: Manuel şifre hash'leme
const hashedPassword = btoa(password); // Güvensiz!
```

## 🛡️ Güvenlik Güncellemeleri

- Düzenli olarak `npm audit` çalıştırın
- Bağımlılıkları güncel tutun
- Supabase güncellemelerini takip edin
- Security advisory'leri izleyin

## 📞 İletişim

Güvenlik ile ilgili sorularınız için:
- Email: [your-email@example.com]
- GitHub Issues: Sadece genel sorular için

---

**Son Güncelleme:** 2024
**Versiyon:** 1.0.0
