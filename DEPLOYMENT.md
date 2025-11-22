# 🚀 Deployment Rehberi

Bu dokümanda projenin farklı platformlara nasıl deploy edileceği anlatılmaktadır.

## 📋 Ön Hazırlık

### 1. Environment Variables

Tüm deployment platformlarında şu environment variables'ları ayarlayın:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Supabase Kurulumu

1. [Supabase](https://supabase.com) hesabı oluşturun
2. Yeni proje oluşturun
3. SQL Editor'de migration dosyalarını çalıştırın
4. RLS politikalarını aktif edin
5. API anahtarlarını kopyalayın

## 🌐 Netlify Deployment

### Otomatik Deployment (Önerilen)

1. **GitHub'a Push Edin:**
   ```bash
   git push origin main
   ```

2. **Netlify'da Proje Oluşturun:**
   - [Netlify](https://netlify.com) hesabınıza girin
   - "New site from Git" tıklayın
   - GitHub repository'nizi seçin

3. **Build Settings:**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

4. **Environment Variables:**
   - Site settings > Environment variables
   - `VITE_SUPABASE_URL` ekleyin
   - `VITE_SUPABASE_ANON_KEY` ekleyin

5. **Deploy:**
   - "Deploy site" tıklayın
   - Her push otomatik deploy tetikler

### Manuel Deployment

```bash
# Build
npm run build

# Netlify CLI ile deploy
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## ▲ Vercel Deployment

### Otomatik Deployment

1. **Vercel'e Bağlanın:**
   - [Vercel](https://vercel.com) hesabınıza girin
   - "New Project" tıklayın
   - GitHub repository'nizi import edin

2. **Environment Variables:**
   - Settings > Environment Variables
   - `VITE_SUPABASE_URL` ekleyin
   - `VITE_SUPABASE_ANON_KEY` ekleyin

3. **Deploy:**
   - Otomatik build başlar
   - Her push otomatik deploy tetikler

### Manuel Deployment

```bash
# Vercel CLI
npm install -g vercel
vercel login
vercel --prod
```

## 🔥 Firebase Hosting

```bash
# Firebase CLI
npm install -g firebase-tools
firebase login
firebase init hosting

# Build
npm run build

# Deploy
firebase deploy --only hosting
```

## 🐳 Docker Deployment

### Dockerfile Oluşturma

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Build ve Run

```bash
# Build image
docker build -t komiser-app .

# Run container
docker run -p 80:80 \
  -e VITE_SUPABASE_URL=your_url \
  -e VITE_SUPABASE_ANON_KEY=your_key \
  komiser-app
```

## ☁️ AWS S3 + CloudFront

```bash
# Build
npm run build

# S3'e upload
aws s3 sync dist/ s3://your-bucket-name --delete

# CloudFront cache invalidation
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/*"
```

## 🔧 Production Optimizasyonları

### 1. Build Optimizasyonu

```json
// vite.config.ts
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js']
        }
      }
    }
  }
})
```

### 2. Environment-Specific Configs

```typescript
// src/config.ts
export const config = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  enableAnalytics: import.meta.env.PROD,
  logLevel: import.meta.env.DEV ? 'debug' : 'error'
};
```

### 3. Performance Monitoring

```typescript
// src/lib/analytics.ts
export const trackPageView = (page: string) => {
  if (config.enableAnalytics) {
    // Google Analytics, Mixpanel, vb.
  }
};
```

## 🔒 Production Security Checklist

- [ ] Environment variables doğru ayarlandı
- [ ] `.env.local` commit edilmedi
- [ ] HTTPS aktif
- [ ] CORS ayarları yapıldı
- [ ] Rate limiting aktif
- [ ] Error logging yapılandırıldı
- [ ] Backup stratejisi var
- [ ] Monitoring aktif
- [ ] SSL sertifikası geçerli
- [ ] Security headers ayarlandı

## 📊 Monitoring ve Logging

### Sentry Integration

```bash
npm install @sentry/react
```

```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

### Supabase Logs

```sql
-- Supabase Dashboard > Logs
-- API logs
-- Database logs
-- Auth logs
```

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
      - uses: netlify/actions/cli@master
        with:
          args: deploy --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🆘 Troubleshooting

### Build Hatası

```bash
# Cache temizle
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Environment Variables Çalışmıyor

```bash
# Vite için VITE_ prefix gerekli
VITE_SUPABASE_URL=...  # ✅ Doğru
SUPABASE_URL=...       # ❌ Yanlış
```

### 404 Hatası (SPA Routing)

Netlify için `_redirects` dosyası:
```
/*    /index.html   200
```

Vercel için `vercel.json`:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## 📞 Destek

Deployment sorunları için:
- GitHub Issues
- [Netlify Docs](https://docs.netlify.com)
- [Vercel Docs](https://vercel.com/docs)
- [Supabase Docs](https://supabase.com/docs)

---

**Son Güncelleme:** 2024
