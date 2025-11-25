# 🔒 GÜVENLİK KONTROL REHBERİ

## 1. .ENV DOSYASI GÜVENLİĞİ

### ✅ Kontrol Listesi:

**1.1. .env.local dosyası Git'te mi?**

Komut çalıştır:
```bash
git ls-files | grep .env
```

**Sonuç:**
- ✅ Hiçbir şey göstermemeli
- ❌ Eğer `.env.local` görünüyorsa → Hemen silin ve `.gitignore`'a ekleyin

**1.2. .gitignore kontrolü:**

`.gitignore` dosyasında şunlar olmalı:
```
.env
.env.local
.env*.local
*.env
```

**1.3. Public repo dikkat!**

Eğer GitHub'a upload ettiyseniz:
```bash
# Eğer .env.local yanlışlıkla commit edilmişse:
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env.local" \
  --prune-empty --tag-name-filter cat -- --all

# Sonra force push (DİKKAT: Tehlikeli!)
git push origin --force --all
```

⚠️ **Daha güvenli yol:** Supabase keys'leri yenileyin!

---

## 2. SUPABASE ROW LEVEL SECURITY (RLS)

### 2.1. RLS Durumunu Kontrol Et

**Supabase Dashboard → SQL Editor** → Aşağıdaki sorguyu çalıştır:

```sql
-- Hangi tablolarda RLS aktif/pasif kontrol et
SELECT 
  schemaname,
  tablename,
  rowsecurity AS "RLS Aktif mi?"
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;
```

**Beklenen Sonuç:**
```
questions         → true ✅
quiz_results      → true ✅
subject_tests     → true ✅
subjects          → true ✅
topics            → true ✅
topic_progress    → true ✅
users             → true ✅
announcements     → true ✅
calendar_events   → true ✅
messages          → true ✅
notes             → true ✅
```

---

### 2.2. RLS Aktif Değilse → Aktif Et!

**Tüm tablolar için RLS'yi aktif et:**

```sql
-- RLS'yi aktif et
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE topic_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

---

### 2.3. RLS Politikalarını Kontrol Et

**Mevcut politikaları görüntüle:**

```sql
-- Tüm RLS politikalarını listele
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

---

### 2.4. Eksik Politikaları Ekle

#### A) USERS Tablosu

```sql
-- Kullanıcılar kendi profillerini görebilir
DROP POLICY IF EXISTS "Users can view own profile" ON users;
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- Kullanıcılar kendi profillerini güncelleyebilir
DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Admin tüm kullanıcıları görebilir
DROP POLICY IF EXISTS "Admins can view all users" ON users;
CREATE POLICY "Admins can view all users"
ON users FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);
```

#### B) QUIZ_RESULTS Tablosu

```sql
-- Kullanıcılar sadece kendi sonuçlarını görebilir
DROP POLICY IF EXISTS "Users can view own results" ON quiz_results;
CREATE POLICY "Users can view own results"
ON quiz_results FOR SELECT
USING (auth.uid() = user_id);

-- Kullanıcılar kendi sonuçlarını ekleyebilir
DROP POLICY IF EXISTS "Users can insert own results" ON quiz_results;
CREATE POLICY "Users can insert own results"
ON quiz_results FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admin tüm sonuçları görebilir
DROP POLICY IF EXISTS "Admins can view all results" ON quiz_results;
CREATE POLICY "Admins can view all results"
ON quiz_results FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);
```

#### C) MESSAGES Tablosu

```sql
-- Kullanıcılar kendi mesajlarını görebilir
DROP POLICY IF EXISTS "Users can view own messages" ON messages;
CREATE POLICY "Users can view own messages"
ON messages FOR SELECT
USING (
  auth.uid() = sender_id OR 
  auth.uid() = receiver_id
);

-- Kullanıcılar mesaj gönderebilir
DROP POLICY IF EXISTS "Users can send messages" ON messages;
CREATE POLICY "Users can send messages"
ON messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- Kullanıcılar aldıkları mesajları güncelleyebilir (okundu işareti)
DROP POLICY IF EXISTS "Users can update received messages" ON messages;
CREATE POLICY "Users can update received messages"
ON messages FOR UPDATE
USING (auth.uid() = receiver_id);
```

#### D) NOTES Tablosu

```sql
-- Kullanıcılar sadece kendi notlarını görebilir
DROP POLICY IF EXISTS "Users can view own notes" ON notes;
CREATE POLICY "Users can view own notes"
ON notes FOR SELECT
USING (auth.uid() = user_id);

-- Kullanıcılar not oluşturabilir
DROP POLICY IF EXISTS "Users can create notes" ON notes;
CREATE POLICY "Users can create notes"
ON notes FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Kullanıcılar kendi notlarını güncelleyebilir
DROP POLICY IF EXISTS "Users can update own notes" ON notes;
CREATE POLICY "Users can update own notes"
ON notes FOR UPDATE
USING (auth.uid() = user_id);

-- Kullanıcılar kendi notlarını silebilir
DROP POLICY IF EXISTS "Users can delete own notes" ON notes;
CREATE POLICY "Users can delete own notes"
ON notes FOR DELETE
USING (auth.uid() = user_id);
```

#### E) TOPIC_PROGRESS Tablosu

```sql
-- Kullanıcılar kendi progress'lerini görebilir
DROP POLICY IF EXISTS "Users can view own progress" ON topic_progress;
CREATE POLICY "Users can view own progress"
ON topic_progress FOR SELECT
USING (auth.uid() = user_id);

-- Kullanıcılar progress ekleyebilir/güncelleyebilir
DROP POLICY IF EXISTS "Users can upsert own progress" ON topic_progress;
CREATE POLICY "Users can upsert own progress"
ON topic_progress FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

#### F) PUBLIC READ Tabloları (Herkes okuyabilir, sadece admin yazabilir)

```sql
-- SUBJECTS - Herkes okuyabilir
DROP POLICY IF EXISTS "Anyone can view subjects" ON subjects;
CREATE POLICY "Anyone can view subjects"
ON subjects FOR SELECT
USING (true);

-- Admin yazabilir
DROP POLICY IF EXISTS "Admins can manage subjects" ON subjects;
CREATE POLICY "Admins can manage subjects"
ON subjects FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Aynı şekilde QUESTIONS, TOPICS, SUBJECT_TESTS için:
DROP POLICY IF EXISTS "Anyone can view questions" ON questions;
CREATE POLICY "Anyone can view questions"
ON questions FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins can manage questions" ON questions;
CREATE POLICY "Admins can manage questions"
ON questions FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- TOPICS için
DROP POLICY IF EXISTS "Anyone can view topics" ON topics;
CREATE POLICY "Anyone can view topics"
ON topics FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins can manage topics" ON topics;
CREATE POLICY "Admins can manage topics"
ON topics FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- SUBJECT_TESTS için
DROP POLICY IF EXISTS "Anyone can view tests" ON subject_tests;
CREATE POLICY "Anyone can view tests"
ON subject_tests FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins can manage tests" ON subject_tests;
CREATE POLICY "Admins can manage tests"
ON subject_tests FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);
```

---

### 2.5. Test Et!

**RLS'nin çalıştığını test et:**

```sql
-- Admin olarak giriş yap, sonra çalıştır:
SELECT COUNT(*) FROM users; -- Tüm kullanıcıları görmeli

-- Normal kullanıcı olarak giriş yap, sonra çalıştır:
SELECT COUNT(*) FROM users; -- Sadece kendini görmeli (1 sonuç)
```

---

## 3. FRONTEND GÜVENLİK

### 3.1. API Keys Kontrolü

**src/lib/supabase.ts dosyasında:**

```typescript
// ✅ DOĞRU: Environment variable kullanımı
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ❌ YANLIŞ: Hard-coded keys
// const SUPABASE_URL = 'https://xxx.supabase.co';
```

---

### 3.2. Input Validation

**LoginView.tsx kontrolü:**

```typescript
// Email validation
const validateEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Password strength
const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};
```

---

## 4. KONTROL LİSTESİ

### ✅ Tamamlanması Gerekenler:

- [ ] .env.local dosyası Git'te yok
- [ ] .gitignore'da .env* var
- [ ] RLS tüm tablolarda aktif
- [ ] Users tablosu politikaları OK
- [ ] Quiz_results politikaları OK
- [ ] Messages politikaları OK
- [ ] Notes politikaları OK
- [ ] Topic_progress politikaları OK
- [ ] Public read tablolar (subjects, questions, topics, tests) OK
- [ ] Environment variables doğru kullanılıyor
- [ ] Input validation var

---

## 5. ACİL DURUM

### Eğer API Key Sızdıysa:

1. **Supabase Dashboard** → **Settings** → **API**
2. **"Reset project API keys"** butonuna tıkla
3. Yeni keys'leri alıp `.env.local`'i güncelle
4. Uygulamayı yeniden başlat

---

## 6. SONUÇ

**Hemen şimdi yapın:**

1. SQL Editor'de RLS kontrolü yap
2. Eksik politikaları ekle
3. .env.local'i kontrol et

**Bu işlemler 10-15 dakika sürer ama çok önemli!** 🔒

Sorularınız varsa bekliyorum!
