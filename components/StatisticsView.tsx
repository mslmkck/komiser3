import React from 'react';
import { 
  TrendingUp, CheckCircle2, Target, Award, Calendar, Clock, BarChart3, Activity
} from 'lucide-react';
import { Subject } from '../types';

interface StatisticsViewProps {
  subjects: Subject[];
  userStats?: {
    totalQuestionsSolved: number;
    successRate: number;
    weeklyActivity: { day: string; count: number }[];
    recentActivities: any[];
  };
  userName?: string;
}

const StatisticsView: React.FC<StatisticsViewProps> = ({ subjects, userStats, userName }) => {
  const totalQuestionsSolved = userStats?.totalQuestionsSolved || 0;
  const successRate = userStats?.successRate || 0;
  const weeklyActivity = userStats?.weeklyActivity || [];
  const recentActivities = userStats?.recentActivities || [];

  // Günlük performans (bugünkü aktivite)
  const todayActivity = weeklyActivity[weeklyActivity.length - 1]?.count || 0;
  
  // Haftalık ortalama
  const weeklyAverage = weeklyActivity.length > 0 
    ? Math.round(weeklyActivity.reduce((sum, day) => sum + day.count, 0) / weeklyActivity.length)
    : 0;

  // Tamamlanan ders sayısı
  const completedSubjects = subjects.filter(s => s.progress >= 80).length;

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-8 md:pb-0">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 md:p-8 rounded-2xl shadow-lg text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">📊 İstatistiklerim</h1>
        <p className="text-blue-100">
          {userName ? `${userName}, ` : ''}Detaylı çalışma istatistiklerinizi buradan takip edebilirsiniz.
        </p>
      </div>

      {/* Ana İstatistik Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Çözülen Soru */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">TOPLAM</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Çözülen Soru</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{totalQuestionsSolved}</p>
          <p className="text-xs text-gray-400 mt-2">Tüm zamanlar</p>
        </div>

        {/* Başarı Oranı */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">NET</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Başarı Oranı</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">%{successRate}</p>
          <p className="text-xs text-gray-400 mt-2">Ortalama doğru oranı</p>
        </div>

        {/* Günlük Performans */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">BUGÜN</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Günlük Performans</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{todayActivity}</p>
          <p className="text-xs text-gray-400 mt-2">Bugün çözülen soru</p>
        </div>

        {/* Tamamlanan Ders */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">DERS</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Tamamlanan Ders</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{completedSubjects}/{subjects.length}</p>
          <p className="text-xs text-gray-400 mt-2">%80 ve üzeri</p>
        </div>
      </div>

      {/* Haftalık Aktivite ve Ortalama */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Haftalık Aktivite Detay */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Haftalık Aktivite</h3>
            <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>

          <div className="space-y-3">
            {weeklyActivity.map((day, idx) => {
              const percentage = weeklyAverage > 0 ? (day.count / weeklyAverage) * 50 : 0;
              const isToday = idx === weeklyActivity.length - 1;
              
              return (
                <div key={idx} className={`${isToday ? 'bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg' : ''}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`}>
                      {day.day} {isToday && '(Bugün)'}
                    </span>
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{day.count} soru</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${isToday ? 'bg-blue-600' : 'bg-gray-400'}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Haftalık Ortalama</span>
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{weeklyAverage} soru/gün</span>
            </div>
          </div>
        </div>

        {/* Ders Bazlı İlerleme */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Ders Bazlı İlerleme</h3>
            <div className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded-lg">
              <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {subjects.map((subject) => (
              <div key={subject.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: subject.color }}
                    ></div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {subject.title}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    %{subject.progress}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all"
                    style={{ 
                      width: `${subject.progress}%`,
                      backgroundColor: subject.color
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Son Aktiviteler */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Son Aktivitelerim</h3>
          <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded-lg">
            <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentActivities.length > 0 ? (
            recentActivities.slice(0, 6).map((activity, idx) => {
              const isTopicCompletion = activity.type === 'Topic';
              return (
                <div 
                  key={idx} 
                  className={`p-4 rounded-xl border ${
                    isTopicCompletion 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30' 
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0 ${
                      isTopicCompletion ? 'bg-green-500' : 'bg-blue-500'
                    }`}>
                      {isTopicCompletion ? '✓' : '📝'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm mb-1 truncate">
                        {activity.title}
                      </h4>
                      {isTopicCompletion ? (
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {activity.topicTitle} tamamlandı
                        </p>
                      ) : (
                        <>
                          {activity.testTitle && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate mb-1">
                              {activity.testTitle}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            {activity.correct}/{activity.total} doğru
                          </p>
                        </>
                      )}
                      <span className="text-xs text-gray-400 flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1"/> {activity.date}
                      </span>
                    </div>
                    <span className={`font-bold text-lg ${
                      isTopicCompletion ? 'text-green-600' : 'text-blue-600'
                    }`}>
                      {activity.score}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12 text-gray-400">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">Henüz aktivite yok</p>
              <p className="text-sm mt-2">Quiz çözdükçe aktiviteleriniz burada görünecek</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatisticsView;
