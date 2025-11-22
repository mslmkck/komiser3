import { Subject, Question, UserAnalytics, Message, CalendarEvent, EventType, Announcement, Note, PracticeExam, QuestionReport } from '../types';

// Initial Data with placeholders for manual content
export const INITIAL_DATA: Subject[] = [
  { 
    id: '1', 
    title: 'Anayasa Hukuku', 
    description: 'Temel hak ve hürriyetler, yasama, yürütme, yargı.', 
    icon: 'scale', 
    color: '#3b82f6', 
    questionCount: 150, 
    progress: 75,
    summary: "",
    topics: [
      {
        id: 1,
        title: "Anayasa Hukukuna Giriş",
        content: "Anayasa Hukuku, devletin temel yapısını, işleyişini ve bireylerin devlet karşısındaki temel hak ve özgürlüklerini inceleyen hukuk dalıdır.\n\n# Anayasa Türleri\n- **Yazılı Anayasa:** Yetkili organlarca yapılmış ve bir belge halinde toplanmış anayasalardır.\n- **Teâmüli (Geleneksel) Anayasa:** Yazılı bir belgeye dayanmayan, toplumun geleneklerine dayanan anayasalardır (Örn: İngiltere).\n- **Yumuşak Anayasa:** Normal kanunlarla aynı usullerle değiştirilebilen anayasalardır.\n- **Katı (Sert) Anayasa:** Değiştirilmesi normal kanunlardan daha zor usullere bağlanmış anayasalardır."
      },
      {
        id: 2,
        title: "1982 Anayasası Temel İlkeler",
        content: "# 1982 Anayasası'nın Temel Özellikleri\n- Kazuistik (ayrıntılı) yöntemle hazırlanmıştır.\n- Katı bir anayasadır (değiştirilmesi zordur).\n- Otorite - Hürriyet dengesinde otoriteye ağırlık vermiştir.\n\nÖnemli: İlk 3 madde değiştirilemez ve değiştirilmesi teklif dahi edilemez.\n\n# Cumhuriyetin Nitelikleri (Madde 2)\n- İnsan haklarına saygılı devlet\n- Atatürk milliyetçiliğine bağlı devlet\n- Demokratik devlet\n- Laik devlet\n- Sosyal devlet\n- Hukuk devleti"
      },
      {
        id: 3,
        title: "Yasama Organı",
        content: "# Türkiye Büyük Millet Meclisi (TBMM)\nYasama yetkisi Türk Milleti adına Türkiye Büyük Millet Meclisinindir. Bu yetki devredilemez.\n\n- TBMM 600 milletvekilinden oluşur.\n- Milletvekili seçilme yaşı 18'dir.\n- Seçimler 5 yılda bir yapılır.\n\nNot: Cumhurbaşkanlığı seçimleri ile milletvekili genel seçimleri birlikte yapılır."
      }
    ],
    tests: [
      {
        id: 1,
        title: "Test 1",
        description: "Anayasa Hukuku - Temel Kavramlar",
        questionCount: 20,
        difficulty: 'Kolay' as const,
        questions: [
          {
            id: 1,
            text: "1982 Anayasası'na göre, aşağıdakilerden hangisi değiştirilemeyecek hükümlerden biri değildir?",
            options: ["Devletin şeklinin Cumhuriyet olduğu", "Bayrağın şekli", "Başkentin Ankara olduğu", "Milletvekili sayısı", "İstiklal Marşı"],
            correctAnswer: 3,
            explanation: "Milletvekili sayısı Anayasa'da belirtilir ancak değiştirilemez hükümler (ilk 3 madde) arasında yer almaz.",
            subjectId: '1',
            testId: 1
          }
        ]
      },
      {
        id: 2,
        title: "Test 2",
        description: "Anayasa Hukuku - Yasama Organı",
        questionCount: 25,
        difficulty: 'Orta' as const,
        questions: []
      },
      {
        id: 3,
        title: "Test 3",
        description: "Anayasa Hukuku - Yürütme ve Yargı",
        questionCount: 30,
        difficulty: 'Zor' as const,
        questions: []
      }
    ]
  },
  { id: '2', title: 'İdare Hukuku', description: 'İdari teşkilat, kamu personeli ve idari işlem teorisi.', icon: 'building', color: '#f59e0b', questionCount: 120, progress: 40, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "İdare hukuku notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '3', title: 'İnkılap Tarihi', description: 'Osmanlı son dönem, Milli Mücadele ve Atatürk İlkeleri.', icon: 'flag', color: '#ec4899', questionCount: 100, progress: 20, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "İnkılap tarihi notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '4', title: 'Genel Kültür', description: 'Tarih, coğrafya, güncel olaylar ve uluslararası kuruluşlar.', icon: 'globe', color: '#14b8a6', questionCount: 60, progress: 10, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "Genel kültür notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '5', title: 'Türk Ceza Kanunu', description: 'Suç teorisi, ceza sorumluluğu ve yaptırımlar.', icon: 'gavel', color: '#ef4444', questionCount: 180, progress: 60, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "TCK notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '6', title: 'Ceza Muhakemesi Kanunu', description: 'Soruşturma, kovuşturma ve koruma tedbirleri.', icon: 'scroll', color: '#8b5cf6', questionCount: 140, progress: 30, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "CMK notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '7', title: 'İnsan Hakları', description: 'Ulusal ve uluslararası insan hakları hukuku.', icon: 'users', color: '#10b981', questionCount: 90, progress: 90, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "İnsan hakları notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
  { id: '8', title: 'Mevzuatlar', description: 'PVSK, ETK ve disiplin mevzuatı hükümleri.', icon: 'book', color: '#6366f1', questionCount: 220, progress: 55, questions: [], summary: "", topics: [{id: 1, title: "Giriş", content: "Mevzuat notları buraya eklenecek."}], tests: [{id: 1, title: "Test 1", questionCount: 0, questions: [], difficulty: 'Orta' as const}] },
];

export const INITIAL_EVENTS: CalendarEvent[] = [
  { id: 1, title: 'PAEM Deneme Sınavı 1', date: '2025-06-15', time: '10:00', type: EventType.EXAM, description: 'Türkiye geneli online deneme sınavı.' },
  { id: 2, title: 'Anayasa Hukuku Canlı Ders', date: '2024-08-16', time: '20:00', type: EventType.LESSON },
  { id: 3, title: 'Başvuru Son Tarihi', date: '2025-05-20', time: '17:00', type: EventType.DEADLINE, description: 'Sınav başvuru ücretinin yatırılması için son gün.' }
];

export const MOCK_QUESTIONS: Question[] = [
  { id: 101, text: "Türkiye Cumhuriyeti'nin başkenti neresidir?", options: ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya"], correctAnswer: 1, explanation: "Ankara 13 Ekim 1923'te başkent ilan edilmiştir.", subjectId: '4' },
  { id: 102, text: "TBMM kaç yılda bir seçilir?", options: ["3", "4", "5", "6", "7"], correctAnswer: 2, explanation: "Milletvekili genel seçimleri 5 yılda bir yapılır.", subjectId: '1' },
  { id: 103, text: "Aşağıdakilerden hangisi bir yüksek mahkeme değildir?", options: ["Anayasa Mahkemesi", "Yargıtay", "Danıştay", "Sayıştay", "Uyuşmazlık Mahkemesi"], correctAnswer: 3, explanation: "Sayıştay Anayasa'da Yargı bölümünde düzenlense de bir yüksek mahkeme olarak sayılmamıştır.", subjectId: '1' }
];

export const MOCK_USERS: UserAnalytics[] = [
  { 
    id: '101', 
    name: 'Ahmet Yılmaz',
    email: 'ahmet.yilmaz@email.com', 
    lastLogin: '10 dk önce', 
    totalQuestionsSolved: 1540, 
    averageScore: 82, 
    status: 'active',
    subjectPerformance: [
      { subjectTitle: 'Anayasa Hukuku', score: 85 },
      { subjectTitle: 'İdare Hukuku', score: 60 },
      { subjectTitle: 'Ceza Muhakemesi', score: 90 },
      { subjectTitle: 'Mevzuatlar', score: 75 },
    ],
    recentExams: [
      { title: 'Genel Deneme 3', date: '2024-06-10', score: 88 },
      { title: 'Anayasa Konu Testi', date: '2024-06-08', score: 95 },
      { title: 'İdare Hukuku Tarama', date: '2024-06-05', score: 65 },
    ]
  },
  { 
    id: '102', 
    name: 'Ayşe Kaya', 
    email: 'ayse@example.com', 
    lastLogin: '2 gün önce', 
    totalQuestionsSolved: 850, 
    averageScore: 65, 
    status: 'active',
    subjectPerformance: [
      { subjectTitle: 'Anayasa Hukuku', score: 70 },
      { subjectTitle: 'İdare Hukuku', score: 45 },
      { subjectTitle: 'Ceza Muhakemesi', score: 60 },
      { subjectTitle: 'Mevzuatlar', score: 80 },
    ],
    recentExams: [
      { title: 'Genel Deneme 2', date: '2024-06-01', score: 62 },
      { title: 'Mevzuat Testi', date: '2024-05-28', score: 85 },
    ]
  },
  { 
    id: '103', 
    name: 'Can Yıldız', 
    email: 'can@example.com', 
    lastLogin: '1 hafta önce', 
    totalQuestionsSolved: 120, 
    averageScore: 45, 
    status: 'inactive',
    subjectPerformance: [
      { subjectTitle: 'Anayasa Hukuku', score: 40 },
      { subjectTitle: 'İdare Hukuku', score: 30 },
      { subjectTitle: 'Ceza Muhakemesi', score: 50 },
      { subjectTitle: 'Mevzuatlar', score: 55 },
    ],
    recentExams: [
      { title: 'Seviye Tespit Sınavı', date: '2024-05-15', score: 45 },
    ]
  },
];

export const MOCK_MESSAGES: Message[] = [
  { id: 1, senderId: '101', receiverId: 'admin', content: 'Merhaba, bir konuda desteğe ihtiyacım var.', timestamp: new Date(Date.now() - 86400000).toISOString(), isRead: true },
  { id: 2, senderId: 'admin', receiverId: '101', content: 'Merhaba Ahmet, nasıl yardımcı olabilirim?', timestamp: new Date(Date.now() - 86000000).toISOString(), isRead: true },
  { id: 3, senderId: '101', receiverId: 'admin', content: 'Sınav başvuru tarihleri ne zaman güncellenecek?', timestamp: new Date(Date.now() - 85000000).toISOString(), isRead: true },
  { id: 4, senderId: '102', receiverId: 'admin', content: 'Şifremi değiştiremiyorum.', timestamp: new Date(Date.now() - 40000000).toISOString(), isRead: false },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  { id: 1, title: 'Yeni Türkiye geneli deneme sınavı sisteme yüklendi.', type: 'exam', date: new Date().toISOString() },
  { id: 2, title: 'Gece 24:00 - 01:00 arası planlı bakım çalışması.', type: 'system', date: new Date(Date.now() - 86400000).toISOString() },
];

export const INITIAL_NOTES: Note[] = [
  { id: 1, title: 'Anayasa İlkeleri', content: 'Cumhuriyetçilik, Milliyetçilik, Halkçılık, Devletçilik, Laiklik, İnkılapçılık.', date: new Date().toISOString(), color: 'bg-yellow-100 border-yellow-200 text-yellow-900' },
  { id: 2, title: 'Sınav Başvuru', content: 'Başvuru ücretini yatırmayı unutma!', date: new Date().toISOString(), color: 'bg-red-100 border-red-200 text-red-900' }
];

export const INITIAL_REPORTS: QuestionReport[] = [
  { id: 1, questionId: 102, questionText: 'TBMM kaç yılda bir seçilir?', userId: '101', userName: 'Ahmet Yılmaz', reason: 'Seçenekler güncel değil.', date: new Date().toISOString(), status: 'pending' }
];

export const INITIAL_PRACTICE_EXAMS: PracticeExam[] = [
  {
    id: 1,
    title: "Genel Deneme Sınavı 1",
    description: "Tüm konuları kapsayan, gerçek sınav formatında hazırlanmış deneme.",
    duration: 120,
    difficulty: 'Orta',
    questionCount: 100,
    questions: MOCK_QUESTIONS,
    isSolved: false
  },
  {
    id: 2,
    title: "PAEM Prova Sınavı",
    description: "Geçmiş yılların soru tiplerine benzer, ileri seviye deneme sınavı.",
    duration: 120,
    difficulty: 'Zor',
    questionCount: 100,
    questions: MOCK_QUESTIONS, 
    isSolved: true,
    lastScore: 85
  }
];
