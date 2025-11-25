# 🎨 YENİ TASARIM SİSTEMİ KULLANIM REHBERİ

## ✅ Neler Eklendi?

### 1. **index.css** - Design System (CSS Variables)
Merkezi tema yönetimi sistemi

### 2. **components/common/Button.tsx** - Ortak Buton
Tutarlı buton componentleri

### 3. **components/common/Card.tsx** - Ortak Kart
Tutarlı kart componentleri

### 4. **components/common/Toast.tsx** - Bildirim Sistemi
Kullanıcı bildirimleri için toast sistemi

---

## 🚀 ENTEGRASYON (Adım Adım)

### 1. Toast Provider'ı Ekle

**index.tsx dosyasını düzenle:**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './src/App';
import { ThemeProvider } from './src/contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/common/Toast';  // 👈 EKLE

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <ToastProvider>  {/* 👈 EKLE */}
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </ToastProvider>  {/* 👈 EKLE */}
    </ErrorBoundary>
  </React.StrictMode>
);
```

---

## 📝 KULLANIM ÖRNEKLERİ

### A) Button Kullanımı

```typescript
import Button from '../components/common/Button';
import { Plus, Save, Trash2 } from 'lucide-react';

// Temel kullanım
<Button variant="primary">
  Kaydet
</Button>

// İkonlu buton
<Button variant="success" icon={<Plus />}>
  Yeni Ekle
</Button>

// Loading state
<Button variant="primary" loading={isLoading}>
  Yükleniyor...
</Button>

// Farklı boyutlar
<Button size="sm" variant="secondary">Küçük</Button>
<Button size="md" variant="primary">Orta</Button>
<Button size="lg" variant="success">Büyük</Button>

// Farklı varyantlar
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="success">Success</Button>
<Button variant="danger">Danger</Button>
<Button variant="warning">Warning</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="outline">Outline</Button>

// Sağda ikon
<Button variant="danger" icon={<Trash2 />} iconPosition="right">
  Sil
</Button>

// Full width
<Button variant="primary" fullWidth>
  Tam Genişlik
</Button>
```

---

### B) Card Kullanımı

```typescript
import Card from '../components/common/Card';

// Temel kullanım
<Card>
  <h3>Başlık</h3>
  <p>İçerik</p>
</Card>

// Farklı varyantlar
<Card variant="elevated">
  Gölgeli Kart
</Card>

<Card variant="bordered">
  Kenarlıklı Kart
</Card>

<Card variant="ghost">
  Transparan Kart
</Card>

// Farklı padding'ler
<Card padding="sm">Küçük Padding</Card>
<Card padding="md">Orta Padding</Card>
<Card padding="lg">Büyük Padding</Card>
<Card padding="none">Padding Yok</Card>

// Hover effect
<Card variant="elevated" hover>
  Üzerine gelince büyür
</Card>

// Clickable
<Card clickable onClick={() => alert('Tıklandı!')}>
  Tıklanabilir Kart
</Card>
```

---

### C) Toast Kullanımı

```typescript
import { useToast } from '../components/common/Toast';

function MyComponent() {
  const { showToast } = useToast();

  const handleSuccess = () => {
    showToast({
      type: 'success',
      title: 'Başarılı!',
      message: 'İşlem başarıyla tamamlandı.'
    });
  };

  const handleError = () => {
    showToast({
      type: 'error',
      title: 'Hata!',
      message: 'Bir şeyler yanlış gitti.'
    });
  };

  const handleWarning = () => {
    showToast({
      type: 'warning',
      title: 'Uyarı!',
      message: 'Bu işlem geri alınamaz.'
    });
  };

  const handleInfo = () => {
    showToast({
      type: 'info',
      title: 'Bilgi',
      message: 'Yeni bir güncelleme mevcut.'
    });
  };

  // Sadece başlık
  showToast({
    type: 'success',
    title: 'Kaydedildi!'
  });

  // Özel süre (varsayılan 5000ms)
  showToast({
    type: 'info',
    title: 'Yükleniyor...',
    duration: 3000
  });

  return (
    <div>
      <Button onClick={handleSuccess}>Success Toast</Button>
      <Button onClick={handleError}>Error Toast</Button>
      <Button onClick={handleWarning}>Warning Toast</Button>
      <Button onClick={handleInfo}>Info Toast</Button>
    </div>
  );
}
```

---

### D) CSS Variables Kullanımı

**Component'lerinizde:**

```css
/* Tailwind yerine CSS variables kullanın */

/* ❌ Eski yol: */
.my-button {
  background-color: #3b82f6;
  color: white;
}

/* ✅ Yeni yol: */
.my-button {
  background-color: var(--color-primary);
  color: var(--text-inverted);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-base);
}

/* Dark mode otomatik çalışır! */
.my-card {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}
```

---

## 🔄 ESKİ KODLARI DÖNÜŞTÜRME

### Buton Dönüşümü

```typescript
// ❌ ESKI:
<button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
  Kaydet
</button>

// ✅ YENİ:
<Button variant="primary">
  Kaydet
</Button>
```

### Kart Dönüşümü

```typescript
// ❌ ESKI:
<div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
  İçerik
</div>

// ✅ YENİ:
<Card variant="elevated" padding="md">
  İçerik
</Card>
```

### Alert Dönüşümü

```typescript
// ❌ ESKI:
alert('Başarılı!');

// ✅ YENİ:
showToast({
  type: 'success',
  title: 'Başarılı!',
  message: 'İşlem tamamlandı.'
});
```

---

## 🎨 ÖRNEKLİ SAYFA

İşte yeni componentlerle bir örnek:

```typescript
import React, { useState } from 'react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useToast } from '../components/common/Toast';
import { Save, Plus, Trash2 } from 'lucide-react';

function ExamplePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    
    // Simulated API call
    setTimeout(() => {
      setLoading(false);
      showToast({
        type: 'success',
        title: 'Kaydedildi!',
        message: 'Değişiklikler başarıyla kaydedildi.'
      });
    }, 2000);
  };

  return (
    <div className="p-8 bg-secondary">
      <Card variant="elevated" padding="lg">
        <h1 className="text-2xl font-bold text-primary mb-6">
          Örnek Sayfa
        </h1>

        <div className="flex gap-3 mb-6">
          <Button 
            variant="primary" 
            icon={<Save />}
            loading={loading}
            onClick={handleSave}
          >
            Kaydet
          </Button>
          
          <Button variant="success" icon={<Plus />}>
            Yeni Ekle
          </Button>
          
          <Button variant="danger" icon={<Trash2 />}>
            Sil
          </Button>
          
          <Button variant="ghost">
            İptal
          </Button>
        </div>

        <Card variant="bordered" padding="md">
          <p className="text-secondary">
            Bu yeni design system kullanarak oluşturulmuş bir örnektir.
          </p>
        </Card>
      </Card>
    </div>
  );
}

export default ExamplePage;
```

---

## ✅ ENTEGRASYON KONTROL LİSTESİ

- [ ] index.tsx'e ToastProvider eklendi
- [ ] index.css import edildi (index.html'de)
- [ ] Button component kullanıldı
- [ ] Card component kullanıldı
- [ ] Toast sistemi test edildi
- [ ] CSS Variables kullanıldı
- [ ] Dark mode test edildi

---

## 🎯 SONRAKİ ADIMLAR

1. **index.tsx'i güncelle** (ToastProvider ekle)
2. **Bir sayfada dene** (örnek yukarıda)
3. **alert() yerine showToast() kullan**
4. **Eski butonları yeni Button ile değiştir**
5. **CSS'lerde var() kullanmaya başla**

---

## 💡 İPUÇLARI

1. **Tutarlılık**: Artık tüm butonlar için Button component kullanın
2. **Renk Tema**: Inline style yerine CSS variables kullanın
3. **Toast**: alert() ve console.log() yerine toast kullanın
4. **Card**: Tekrarlanan div yapıları yerine Card kullanın
5. **Animasyonlar**: animate-fadeIn, animate-slideUp gibi hazır classlar

---

**Sorularınız olursa sormaktan çekinmeyin!** 🚀
