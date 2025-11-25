-- BU SCRIPT, ÖĞRENCİLERİN ADMİN KULLANCISINI GÖRÜP MESAJ ATABİLMESİNİ SAĞLAR

-- 1. Mevcut kısıtlamayı gevşetiyoruz: Herkes 'admin' rolündeki kullanıcıları görebilsin.
-- Not: Mevcut "Users can view their own profile" politikasına ek olarak çalışır (OR mantığı).
CREATE POLICY "Anyone can view admin profiles"
ON public.users FOR SELECT
USING (role = 'admin');

-- 2. Mesajlar tablosu için de garantiye alalım (Zaten varsa hata verebilir, sorun değil)
-- Kullanıcılar kendilerine gelen veya kendilerinin attığı mesajları görebilsin.
DROP POLICY IF EXISTS "Users can view their own messages" ON public.messages;
CREATE POLICY "Users can view their own messages"
ON public.messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- 3. Mesaj gönderme izni
DROP POLICY IF EXISTS "Users can insert their own messages" ON public.messages;
CREATE POLICY "Users can insert their own messages"
ON public.messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- 4. Mesaj güncelleme (Okundu bilgisi için)
DROP POLICY IF EXISTS "Users can update their own messages" ON public.messages;
CREATE POLICY "Users can update their own messages"
ON public.messages FOR UPDATE
USING (auth.uid() = receiver_id OR auth.uid() = sender_id);
