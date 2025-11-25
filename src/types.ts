
export enum ViewState {
  LOGIN = 'LOGIN', // Login View
  DASHBOARD = 'DASHBOARD',
  SUBJECTS = 'SUBJECTS',
  SUBJECT_DETAIL = 'SUBJECT_DETAIL',
  TEST_SELECTION = 'TEST_SELECTION',
  TEST_DETAIL = 'TEST_DETAIL', // Test Detay (Soru Ekleme)
  QUIZ = 'QUIZ',
  STATS = 'STATS', // Takvim Görünümü
  PROFILE = 'PROFILE', // Ayarlar Görünümü
  NOTES = 'NOTES', // Notlar Görünümü
  PRACTICE_EXAMS = 'PRACTICE_EXAMS', // Deneme Sınavları Listesi
  PRACTICE_EXAM_DETAIL = 'PRACTICE_EXAM_DETAIL', // Deneme Sınavı Düzenleme (Admin)
  USERS = 'USERS', // Öğrenci Listesi (Admin)
  MESSAGES = 'MESSAGES', // Mesajlaşma / Yardım Merkezi
  ANALYTICS = 'ANALYTICS' // Analitik Görünümü
}

export type UserRole = 'admin' | 'student';

export interface Topic {
  id: number;
  title: string;
  content: string;
  isCompleted?: boolean;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; // Index 0-4 (A-E)
  explanation: string;
  subjectId?: string; // Analiz için gerekli
  testId?: number; // Hangi teste ait olduğu
}

export interface SubjectTest {
  id: number;
  title: string; // "Test 1", "Test 2", etc.
  description?: string;
  questionCount: number;
  questions: Question[];
  isSolved?: boolean;
  lastScore?: number;
  difficulty?: 'Kolay' | 'Orta' | 'Zor';
}

export interface Subject {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  questionCount: number;
  progress: number;
  summary?: string; // Geriye dönük uyumluluk için opsiyonel bırakıldı
  topics?: Topic[]; // Yeni konu yapısı
  questions?: Question[]; // Deprecated - artık tests içinde
  tests?: SubjectTest[]; // Yeni test yapısı
}

export interface PracticeExam {
  id: number;
  title: string;
  description: string;
  duration: number; // dakika cinsinden
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  questionCount: number;
  questions: Question[];
  isSolved: boolean;
  lastScore?: number;
}

export interface QuizResult {
  subjectId: string;
  totalQuestions: number;
  correct: number;
  date: string;
}

export interface GeminiQuizResponse {
  questions: Question[];
}

// Calendar Types
export enum EventType {
  EXAM = 'EXAM',
  LESSON = 'LESSON',
  DEADLINE = 'DEADLINE',
  OTHER = 'OTHER'
}

export interface CalendarEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: EventType;
  description?: string;
}

// User Profile Types
export interface UserProfile {
  id: string; // Added ID for messaging
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
}

export interface Announcement {
  id: number;
  title: string;
  content?: string; // ✅ Eklendi
  type: 'exam' | 'system' | 'content';
  date: string; // ISO String or relative time hint
}

export interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
  color: string; // Tailwind classes for color styling
}

// Analytics & Reports
export interface UserSubjectPerformance {
  subjectTitle: string;
  score: number; // 0-100
}

export interface UserAnalytics {
  id: string;
  name: string;
  email: string;
  lastLogin: string;
  totalQuestionsSolved: number;
  averageScore: number; // 0-100
  status: 'active' | 'inactive';
  subjectPerformance?: UserSubjectPerformance[];
  recentExams?: { title: string; date: string; score: number }[];
}

export interface QuestionReport {
  id: number;
  questionId: number;
  questionText: string;
  userId: string;
  userName: string;
  reason: string;
  date: string;
  status: 'pending' | 'resolved';
}

export interface Message {
  id: string; // UUID olarak değişti
  senderId: string;
  receiverId: string;
  message: string; // DB kolonu: message
  subject?: string; // DB kolonu: subject
  timestamp: string;
  isRead: boolean;

  // Geriye dönük uyumluluk için (bazı yerlerde content kullanılıyor olabilir)
  content?: string;
}
