# Soru Sayısı Tutarsızlığı Sorunu - Çözüm

## Sorun Tanımı

Kullanıcı dersler sayfasında soru sayısının 0 göründüğünü ama "Kendini Dene" butonuna tıkladığında 9 sorunun olduğunu bildirdi. Ayrıca anasayfadan testlere gidip Anayasa Hukuku seçtiğinde 1 test 2 soru gösteriyordu.

## Sorunun Kök Nedeni

Uygulamada **iki farklı soru sayısı kaynağı** kullanılıyordu:

1. **`subject.questionCount`**: Veritabanından COUNT sorgusu ile çekilen gerçek soru sayısı
2. **`subject.questions?.length`**: Lazy load edilen soru array'inin uzunluğu (başlangıçta boş)

### Performans Optimizasyonu Yan Etkisi

`useAppState.ts` dosyasında performans optimizasyonu için:
- **Admin kullanıcılar** için tüm sorular yükleniyor
- **Öğrenci kullanıcılar** için sorular lazy load ediliyor (sadece ihtiyaç olduğunda)

```typescript
// Admin için soruları yükle, öğrenci için lazy load
let questionsData: any[] = [];
if (userRole === 'admin') {
  const { data: allQuestions } = await supabase
    .from('questions')
    .select('*')
    .eq('subject_id', subject.id)
    .order('id');
  questionsData = allQuestions || [];
}
```

Bu yüzden öğrenci için `subject.questions` başlangıçta boş array oluyordu.

## Yapılan Düzeltmeler

### 1. SubjectDetail.tsx - Soru Sayısı Gösterimi

**Değişiklik**: `subject.questions?.length` yerine `subject.questionCount` kullanıldı.

```typescript
// ÖNCE (YANLIŞ)
<span>{subject.questions?.length || 0}</span>

// SONRA (DOĞRU)
<span>{subject.questionCount || 0}</span>
```

**Etkilenen Yerler**:
- Hero section'daki soru sayısı kutusu
- "Kendini Dene" butonundaki soru sayısı metni
- Buton disabled kontrolü

### 2. SubjectDetail.tsx - Loading State Eklendi

Soruların yüklenme durumunu takip etmek için `questionsLoading` state'i eklendi:

```typescript
const [questionsLoading, setQuestionsLoading] = useState(false);

useEffect(() => {
  const loadQuestions = async () => {
    if (userRole === 'student' && (!subject.questions || subject.questions.length === 0) && subject.questionCount > 0) {
      setQuestionsLoading(true);
      // ... sorular yükle
      setQuestionsLoading(false);
    }
  };
  loadQuestions();
}, [subject.id, userRole, subject.questionCount]);
```

### 3. SubjectDetail.tsx - "Kendini Dene" Butonu İyileştirildi

```typescript
<button 
  onClick={() => {
    if (subject.questionCount && subject.questionCount > 0) {
      if (subject.questions && subject.questions.length > 0) {
        onStartQuiz();
      } else if (!questionsLoading) {
        alert('Sorular yükleniyor, lütfen birkaç saniye bekleyin...');
      }
    } else {
      alert('Bu konu için henüz soru hazırlanmamıştır.');
    }
  }}
  disabled={!subject.questionCount || subject.questionCount === 0 || questionsLoading}
>
  {questionsLoading ? 'Sorular Yükleniyor...' : 'Sınavı Başlat'}
</button>
```

### 4. App.tsx - Test Seçiminde Soru Yükleme

Test seçildiğinde soruların otomatik yüklenmesi sağlandı:

```typescript
const handleTestSelect = async (subject: Subject, test: any) => {
  let testQuestions = test.questions || [];
  
  // Eğer sorular yüklenmemişse, veritabanından çek
  if (testQuestions.length === 0 && test.questionCount > 0) {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('test_id', test.id.toString())
      .order('id');
    
    if (data && data.length > 0) {
      testQuestions = data.map((q: any) => ({
        id: parseInt(q.id),
        text: q.text,
        options: [q.option_a, q.option_b, q.option_c, q.option_d],
        correctAnswer: q.correct_answer,
        explanation: q.explanation
      }));
    }
  }
  
  const testSubject: Subject = {
    ...subject,
    title: `${subject.title} - ${test.title}`,
    questions: testQuestions,
    questionCount: test.questionCount
  };
  // ...
};
```

## Sonuç

Artık:
- ✅ Dersler sayfasında doğru soru sayısı gösteriliyor (`questionCount` kullanılarak)
- ✅ "Kendini Dene" butonu sorular yüklenene kadar bekliyor
- ✅ Test seçildiğinde sorular otomatik yükleniyor
- ✅ Kullanıcı deneyimi iyileştirildi (loading state gösterimi)

## Test Edilmesi Gerekenler

1. Öğrenci olarak giriş yap
2. Anayasa Hukuku dersine gir
3. Soru sayısının doğru gösterildiğini kontrol et
4. "Kendini Dene" butonuna tıkla ve soruların yüklendiğini gör
5. Testler sayfasından bir test seç ve soruların yüklendiğini kontrol et
