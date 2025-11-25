import React from 'react';
import {
  PlayCircle,
  HelpCircle,
  ClipboardList,
  FileText,
  CheckCircle2,
  TrendingUp,
  BarChart2,
  Megaphone,
  Flame,
  Timer,
  ArrowRight,
  Bell
} from 'lucide-react';
import { ViewState, UserRole, Announcement, CalendarEvent, EventType } from '../src/types';

interface DashboardProps {
  userRole: UserRole;
  userProfile: any;
  stats: any;
  announcements: Announcement[];
  events: CalendarEvent[];
  setView: (view: ViewState) => void;
  unreadMessagesCount?: number;
}

const Dashboard: React.FC<DashboardProps> = ({
  userRole,
  userProfile,
  stats,
  announcements = [],
  events = [],
  setView,
  unreadMessagesCount
}) => {
  // Sınava kalan gün hesaplama
  const nextExam = (events || [])
    .filter(e => e.type === EventType.EXAM && new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const daysLeft = nextExam
    ? Math.ceil((new Date(nextExam.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  // İstatistik Kartı Bileşeni
  const StatCard = ({ title, value, subtext, icon: Icon, colorClass, bgClass, onClick }: any) => (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${bgClass} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-8 h-8 ${colorClass}`} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{subtext}</p>
        </div>
      </div>
    </div>
  );

  // Küçük İstatistik Kartı
  const MiniStatCard = ({ title, value, icon: Icon, colorClass, bgClass }: any) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${bgClass}`}>
        <Icon className={`w-7 h-7 ${colorClass}`} />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</p>
        <h4 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</h4>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8 animate-fadeIn pb-24">

      {/* Üst Başlık ve Sınav Sayacı */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Merhaba, {userProfile?.name?.split(' ')[0] || 'Öğrenci'}! 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Bugünkü hedeflerine ulaşmak için harika bir gün.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 px-5 py-3 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
            <Timer className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">SINAVA KALAN</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white">
              {daysLeft !== null ? `${daysLeft} Gün` : 'Tarih Belirle'}
            </p>
          </div>
        </div>
      </div>

      {/* Ana Navigasyon Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Derslerim"
          subtext="Video dersler ve notlar"
          icon={PlayCircle}
          colorClass="text-blue-600"
          bgClass="bg-blue-50 dark:bg-blue-900/20"
          onClick={() => setView(ViewState.SUBJECTS)}
        />
        <StatCard
          title="Testlerim"
          subtext="Konu bazlı test çöz"
          icon={HelpCircle}
          colorClass="text-red-500"
          bgClass="bg-red-50 dark:bg-red-900/20"
          onClick={() => setView(ViewState.TEST_SELECTION)}
        />
        <StatCard
          title="Denemelerim"
          subtext="Genel sınav provası"
          icon={ClipboardList}
          colorClass="text-green-500"
          bgClass="bg-green-50 dark:bg-green-900/20"
          onClick={() => setView(ViewState.PRACTICE_EXAMS)}
        />
        <StatCard
          title="Notlarım"
          subtext="Kişisel notlarını incele"
          icon={FileText}
          colorClass="text-orange-500"
          bgClass="bg-orange-50 dark:bg-orange-900/20"
          onClick={() => setView(ViewState.NOTES)}
        />
      </div>

      {/* İstatistikler ve Grafik Kartı */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol Taraf: Küçük İstatistikler */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <MiniStatCard
            title="Çözülen Soru"
            value={stats?.totalQuestionsSolved || 0}
            icon={CheckCircle2}
            colorClass="text-blue-500"
            bgClass="bg-blue-50 dark:bg-blue-900/20"
          />
          <MiniStatCard
            title="Başarı Oranı"
            value={`%${stats?.successRate || 0}`}
            icon={TrendingUp}
            colorClass="text-green-500"
            bgClass="bg-green-50 dark:bg-green-900/20"
          />
        </div>

        {/* Sağ Taraf: Detaylı Analiz (Mor Kart) */}
        <div
          onClick={() => setView(ViewState.ANALYTICS)}
          className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-3xl p-6 text-white shadow-lg cursor-pointer hover:shadow-xl transition-all relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-10 -mb-10 blur-xl"></div>

          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium mb-1">Detaylı Analiz</p>
              <h3 className="text-2xl font-bold mb-4">Grafikler</h3>
            </div>

            <div className="flex justify-between items-end">
              <button className="flex items-center gap-2 text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition-colors backdrop-blur-sm">
                İncele <ArrowRight className="w-4 h-4" />
              </button>
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <BarChart2 className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alt Bölüm: Duyurular ve Aktiviteler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Duyurular */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm h-full">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-purple-500" />
              Güncel Duyurular
            </h3>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-900/30 px-3 py-1 rounded-full">
              {announcements.length} duyuru
            </span>
          </div>

          <div className="space-y-4">
            {announcements.length > 0 ? (
              announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="flex gap-4 items-start group">
                  <div className="w-10 h-10 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0 group-hover:bg-green-100 transition-colors">
                    {ann.type === 'exam' ? (
                      <Timer className="w-5 h-5 text-green-600" />
                    ) : (
                      <Megaphone className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1 group-hover:text-green-600 transition-colors">
                      {ann.title}
                    </h4>
                    <p className="text-xs text-gray-400">
                      {new Date(ann.date).toLocaleDateString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 text-sm">
                Henüz duyuru yok.
              </div>
            )}
          </div>
        </div>

        {/* Son Aktiviteler */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm h-full">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              Son Aktiviteler
            </h3>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/30 px-3 py-1 rounded-full">
              {stats?.recentActivities?.length || 0} aktivite
            </span>
          </div>

          <div className="space-y-4">
            {stats?.recentActivities && stats.recentActivities.length > 0 ? (
              stats.recentActivities.slice(0, 3).map((activity: any, index: number) => (
                <div key={index} className="flex gap-4 items-center group">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-0.5">
                      {activity.title}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.testTitle || activity.topicTitle || 'Tamamlandı'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-gray-400 bg-gray-50 dark:bg-gray-700/50 px-2 py-1 rounded-lg">
                    {activity.score || 'Tamamlandı'}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <p className="text-sm">Henüz aktivite yok</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
