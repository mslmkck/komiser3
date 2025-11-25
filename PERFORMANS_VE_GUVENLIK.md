# ⚡ PERFORMANS & GÜVENLİK ÖNERİLERİ

## 🚀 PERFORMANS İYİLEŞTİRMELERİ

### 1. CODE SPLITTING & LAZY LOADING

#### A) Route-Based Code Splitting

**Sorun:** Tüm componentler tek bundle'da
**Etki:** İlk yükleme yavaş (özellikle mobilde)

**Çözüm:**

```typescript
// src/App.tsx
import { lazy, Suspense } from 'react';

// Lazy load edilecek componentler
const Dashboard = lazy(() => import('../components/Dashboard'));
const QuizRunner = lazy(() => import('../components/QuizRunner'));
const SubjectDetail = lazy(() => import('../components/SubjectDetail'));
const TestSelection = lazy(() => import('../components/TestSelection'));
const AdminPanel = lazy(() => import('../components/AdminPanel'));

// Loading component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full" />
  </div>
);

// App içinde kullanım
const renderContent = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      {currentView === ViewState.DASHBOARD && <Dashboard {...props} />}
      {currentView === ViewState.QUIZ && <QuizRunner {...props} />}
      {/* ... diğer view'lar */}
    </Suspense>
  );
};
```

**Kazanç:**
- ✅ İlk yükleme %40-50 daha hızlı
- ✅ Bundle boyutu küçülür
- ✅ Mobil kullanıcılar için daha iyi deneyim

---

### 2. REACT PERFORMANCE OPTIMIZATION

#### A) React.memo() Kullanımı

**Sorun:** List item'lar gereksiz yere re-render oluyor

```typescript
// components/common/SubjectCard.tsx
import { memo } from 'react';

interface SubjectCardProps {
  subject: Subject;
  onClick: (subject: Subject) => void;
}

const SubjectCard: React.FC<SubjectCardProps> = memo(({ subject, onClick }) => {
  return (
    <div 
      onClick={() => onClick(subject)}
      className="bg-white p-6 rounded-xl border hover:shadow-lg transition-all"
    >
      <h3>{subject.title}</h3>
      <p>{subject.description}</p>
    </div>
  );
}, (prevProps, nextProps) => {
  // Sadece subject değiştiğinde re-render et
  return prevProps.subject.id === nextProps.subject.id &&
         prevProps.subject.title === nextProps.subject.title;
});

export default SubjectCard;
```

#### B) useMemo & useCallback

```typescript
// Pahalı hesaplamalar için useMemo
const sortedSubjects = useMemo(() => {
  return subjects.sort((a, b) => a.title.localeCompare(b.title));
}, [subjects]);

// Callback fonksiyonlar için useCallback
const handleSubjectClick = useCallback((subject: Subject) => {
  setActiveSubject(subject);
  setView(ViewState.SUBJECT_DETAIL);
}, []);
```

**Kazanç:**
- ✅ Gereksiz re-render'lar engellenir
- ✅ UI daha responsive
- ✅ CPU kullanımı azalır

---

### 3. VERITABANI SORGU OPTİMİZASYONU

#### A) Indexed Queries

**Supabase'de Index Oluşturun:**

```sql
-- questions tablosunda sık kullanılan sorgular için indexler
CREATE INDEX idx_questions_subject_id ON questions(subject_id);
CREATE INDEX idx_questions_test_id ON questions(test_id);
CREATE INDEX idx_questions_subject_test ON questions(subject_id, test_id);

-- quiz_results için
CREATE INDEX idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX idx_quiz_results_subject_id ON quiz_results(subject_id);
CREATE INDEX idx_quiz_results_completed_at ON quiz_results(completed_at DESC);

-- topic_progress için
CREATE INDEX idx_topic_progress_user_subject ON topic_progress(user_id, subject_id);
```

#### B) Pagination Ekleyin

**Sorun:** Tüm veriler bir seferde yükleniyor

```typescript
// hooks/useInfiniteQuestions.ts
const useInfiniteQuestions = (subjectId: string, pageSize = 20) => {
  const [page, setPage] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [hasMore, setHasMore] = useState(true);
  
  const loadMore = async () => {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('subject_id', subjectId)
      .range(page * pageSize, (page + 1) * pageSize - 1)
      .order('id');
    
    if (data && data.length > 0) {
      setQuestions(prev => [...prev, ...data]);
      setPage(p => p + 1);
      setHasMore(data.length === pageSize);
    } else {
      setHasMore(false);
    }
  };
  
  return { questions, loadMore, hasMore };
};
```

**Kazanç:**
- ✅ İlk yükleme çok daha hızlı
- ✅ Daha az bellek kullanımı
- ✅ Daha iyi kullanıcı deneyimi

---

### 4. IMAGE OPTIMIZATION

**Öneri:** Supabase Storage Image Transformation kullanın

```typescript
// lib/imageUtils.ts
export const getOptimizedImageUrl = (
  path: string,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
  }
) => {
  const { width = 800, height, quality = 80 } = options || {};
  
  const transform = [
    `width=${width}`,
    height && `height=${height}`,
    `quality=${quality}`,
    'format=webp'
  ].filter(Boolean).join(',');
  
  return `${supabaseUrl}/storage/v1/render/image/public/${path}?${transform}`;
};
```

---

### 5. CACHING STRATEGY

#### A) React Query Kullanımı (Önerilir)

```bash
npm install @tanstack/react-query
```

```typescript
// lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 dakika
      cacheTime: 10 * 60 * 1000, // 10 dakika
      refetchOnWindowFocus: false,
    },
  },
});
```

```typescript
// hooks/useSubjects.ts
import { useQuery } from '@tanstack/react-query';

export const useSubjects = () => {
  return useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const { data } = await supabase
        .from('subjects')
        .select('*');
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 dakika cache
  });
};
```

**Kazanç:**
- ✅ Otomatik caching
- ✅ Background refetch
- ✅ Optimistic updates
- ✅ Daha az Supabase çağrısı

---

### 6. BUNDLE SIZE OPTIMIZATION

#### A) Bundle Analyzer Ekleyin

```bash
npm install --save-dev rollup-plugin-visualizer
```

```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: './dist/stats.html',
      open: true,
    }),
  ],
});
```

#### B) Tree Shaking & Dead Code Elimination

```typescript
// ❌ Kötü: Tüm kütüphaneyi import eder
import _ from 'lodash';

// ✅ İyi: Sadece gerekli fonksiyonu import eder
import debounce from 'lodash/debounce';
```

---

## 🔒 GÜVENLİK ÖNERİLERİ

### 1. ENV VARIABLES GÜVENLİĞİ

#### .env.local Kontrolü

```bash
# .env.local
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# ❌ ASLA YAPMAYIN:
# - .env.local dosyasını git'e eklemeyin
# - API secret key'leri frontend'de kullanmayın
# - Private key'leri client-side'da saklamayın
```

#### .gitignore Kontrolü

```bash
# .gitignore
.env
.env.local
.env.*.local
```

---

### 2. SUPABASE SECURITY

#### A) Row Level Security (RLS) Politikaları

**Kontrol Edin:**

```sql
-- Kullanıcılar sadece kendi verilerini görebilmeli
CREATE POLICY "Users can view own data"
ON quiz_results
FOR SELECT
USING (auth.uid() = user_id);

-- Kullanıcılar sadece kendi verilerini ekleyebilmeli
CREATE POLICY "Users can insert own data"
ON quiz_results
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admin tüm verileri görebilmeli
CREATE POLICY "Admins can view all"
ON quiz_results
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);
```

#### B) SQL Injection Koruması

**✅ Güvenli: Supabase parametreli sorgular kullanır**

```typescript
// ✅ GÜVENLİ
const { data } = await supabase
  .from('questions')
  .select('*')
  .eq('subject_id', subjectId);

// ❌ ASLA YAPMAYIN (Supabase zaten buna izin vermiyor)
// const { data } = await supabase.rpc('unsafe_query', { 
//   query: `SELECT * FROM questions WHERE subject_id = '${subjectId}'` 
// });
```

---

### 3. XSS KORUMALARI

#### A) Input Sanitization

```typescript
// lib/sanitize.ts
import DOMPurify from 'dompurify';

export const sanitizeHTML = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  });
};

// Kullanım
<div dangerouslySetInnerHTML={{ 
  __html: sanitizeHTML(userInput) 
}} />
```

#### B) Safe Rendering

```typescript
// ✅ GÜVENLİ: React otomatik escape eder
<p>{userInput}</p>

// ⚠️ DİKKATLİ: Sadece güvenilir içerik için
<div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
```

---

### 4. AUTHENTICATION SECURITY

#### A) Token Yönetimi

```typescript
// lib/auth.ts
export const checkTokenExpiry = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) return false;
  
  // Token süresi dolmuş mu?
  const expiresAt = session.expires_at;
  const now = Math.floor(Date.now() / 1000);
  
  if (expiresAt && expiresAt < now) {
    // Token yenile
    const { data } = await supabase.auth.refreshSession();
    return !!data.session;
  }
  
  return true;
};
```

#### B) Secure Password Requirements

```typescript
// lib/validation.ts
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Şifre en az 8 karakter olmalıdır');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('En az bir büyük harf içermelidir');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('En az bir küçük harf içermelidir');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('En az bir rakam içermelidir');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
```

---

### 5. RATE LIMITING

#### Supabase Edge Functions ile

```typescript
// supabase/functions/rate-limit/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const rateLimits = new Map<string, number[]>();

serve(async (req) => {
  const userId = req.headers.get('user-id');
  const now = Date.now();
  
  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  // Son 1 dakikadaki istekleri kontrol et
  const userRequests = rateLimits.get(userId) || [];
  const recentRequests = userRequests.filter(time => now - time < 60000);
  
  if (recentRequests.length >= 60) { // Dakika başına 60 istek
    return new Response('Rate limit exceeded', { status: 429 });
  }
  
  rateLimits.set(userId, [...recentRequests, now]);
  
  return new Response('OK', { status: 200 });
});
```

---

### 6. CONTENT SECURITY POLICY

#### index.html'e ekleyin:

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://aistudiocdn.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: https: blob:;
  connect-src 'self' https://*.supabase.co wss://*.supabase.co;
">
```

---

## 📊 MONİTORİNG & ERROR TRACKING

### 1. Error Boundary

```typescript
// components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Hata logla (Sentry, LogRocket, vs.)
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Supabase'e hata logla
    supabase.from('error_logs').insert({
      error_message: error.message,
      error_stack: error.stack,
      component_stack: errorInfo.componentStack,
      timestamp: new Date().toISOString()
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Bir şeyler yanlış gitti</h1>
            <p className="text-gray-600 mb-6">
              Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 2. Performance Monitoring

```typescript
// lib/performance.ts
export const measurePerformance = (metricName: string) => {
  return {
    start: () => {
      performance.mark(`${metricName}-start`);
    },
    end: () => {
      performance.mark(`${metricName}-end`);
      performance.measure(
        metricName,
        `${metricName}-start`,
        `${metricName}-end`
      );
      
      const measure = performance.getEntriesByName(metricName)[0];
      console.log(`${metricName}: ${measure.duration}ms`);
      
      // Supabase'e performans metriği kaydet
      supabase.from('performance_metrics').insert({
        metric_name: metricName,
        duration_ms: measure.duration,
        timestamp: new Date().toISOString()
      });
    }
  };
};

// Kullanım:
const perf = measurePerformance('load-subjects');
perf.start();
await loadSubjects();
perf.end();
```

---

## ✅ UYGULAMA KONTROL LİSTESİ

### Performans
- [ ] Lazy loading uygulandı
- [ ] React.memo kullanıldı
- [ ] useMemo/useCallback optimizasyonları
- [ ] Bundle size analizi yapıldı
- [ ] Image optimization
- [ ] Database indexler oluşturuldu
- [ ] Caching stratejisi

### Güvenlik
- [ ] RLS politikaları aktif
- [ ] .env dosyası git'te yok
- [ ] XSS korumaları
- [ ] Input validation
- [ ] Rate limiting
- [ ] CSP header
- [ ] Error boundary

### Monitoring
- [ ] Error tracking
- [ ] Performance metrics
- [ ] User analytics
- [ ] Server logs

---

## 🎯 ÖNCELİK SIRASI

### 🔴 Acil (Bu Hafta):
1. RLS politikalarını kontrol et
2. Error boundary ekle
3. .env güvenliği kontrol et

### 🟡 Önemli (Bu Ay):
1. Lazy loading uygula
2. React.memo optimizasyonları
3. Database indexler

### 🟢 İleride:
1. React Query entegrasyonu
2. Performance monitoring
3. Bundle optimization

**Herhangi bir sorunuz olursa, Discord'dan yazabilirsiniz!** 🚀
