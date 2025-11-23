import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, PieChart, Pie, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, CheckCircle2, Target, Award, Clock, BarChart3, Activity, Calendar, Zap
} from 'lucide-react';
import { Subject } from '../types';

interface AnalyticsViewProps {
  subjects: Subject[];
  userStats?: {
    totalQuestionsSolved: number;
    successRate: number;
    weeklyActivity: { day: string; count: number }[];
    recentActivities: any[];
  };
  userName?: string;
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ subjects, userStats, userName }) => {
  // Dashboard ile AYNI veri çekme
  const totalQuestionsSolved = userStats?.totalQuestionsSolved || 0;
  const successRate = userStats?.successRate || 0;
  const weeklyActivity = userStats?.weeklyActivity || [];
  const recentActivities = userStats?.recentActivities || [];

  // Hesaplamalar
  const todayActivity = weeklyActivity[weeklyActivity.length - 1]?.count || 0;
  const weeklyAverage = weeklyActivity.length > 0 
    ? Math.round(weeklyActivity.reduce((sum, day) => sum + day.count, 0) / weeklyActivity.length)
    : 0;
  const completedSubjects = subjects.filter(s => s.progress >= 80).length;

  // Ders performans verisi
  const subjectPerformanceData = subjects.map(s => ({
    name: s.title.length > 15 ? s.title.substring(0, 12) + '...' : s.title,
    fullName: s.title,
    progress: s.progress,
    color: s.color
  }));

  // Başarı dağılımı
  const performanceDistribution = [
    { name: 'Mükemmel', value: subjects.filter(s => s.progress >= 90).length, fill: '#10b981' },
    { name: 'İyi', value: subjects.filter(s => s.progress >= 70 && s.progress < 90).length, fill: '#3b82f6' },
    { name: 'Orta', value: subjects.filter(s => s.progress >= 50 && s.progress < 70).length, fill: '#f59e0b' },
    { name: 'Gelişmeli', value: subjects.filter(s => s.progress < 50).length, fill: '#ef4444' }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-8 md:pb-0">
      {/* Header - Dashboard ile aynı stil */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 md:p-8 rounded-2xl shadow-lg text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">📊 Analiz ve İstatistikler</h1>
        <p className="text-purple-100">
          {userName ? `${userName}, ` : ''}Detaylı performans analizinizi buradan takip edebilirsiniz.
        </p>
      </div>

      {/* Ana İstatistik Kartları - Dashboard'dan geliştirilmiş */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all">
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

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">NET</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Başarı Oranı</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">%{successRate}</p>
          <p className="text-xs text-gray-400 mt-2">Ortalama doğru</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">BUGÜN</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Günlük Performans</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{todayActivity}</p>
          <p className="text-xs text-gray-400 mt-2">Bugün çözülen</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">DERS</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Tamamlanan</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{completedSubjects}/{subjects.length}</p>
          <p className="text-xs text-gray-400 mt-2">%80 ve üzeri</p>
        </div>
      </div>

      {/* Grafikler - 2 Sütun */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Haftalık Aktivite - Area Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Haftalık Aktivite</h3>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-bold text-blue-600">{weeklyAverage} soru/gün</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={weeklyActivity}>
              <defs>
                <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '2px solid #3b82f6',
                  borderRadius: '12px',
                  padding: '8px 12px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorActivity)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Performans Dağılımı - Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Performans Dağılımı</h3>
            <Zap className="w-5 h-5 text-yellow-500" />
          </div>
          {performanceDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400">
              <p>Henüz veri yok</p>
            </div>
          )}
        </div>
      </div>

      {/* Ders Bazlı Performans - Bar Chart */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Ders Bazlı Performans</h3>
          <BarChart3 className="w-5 h-5 text-purple-600" />
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={subjectPerformanceData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#6b7280" 
              angle={-45} 
              textAnchor="end" 
              height={80}
              style={{ fontSize: '11px' }}
            />
            <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#fff', 
                border: '2px solid #8b5cf6',
                borderRadius: '12px'
              }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 rounded-lg shadow-lg border-2 border-purple-500">
                      <p className="font-bold text-gray-900">{payload[0].payload.fullName}</p>
                      <p className="text-purple-600 font-bold">%{payload[0].value}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="progress" radius={[8, 8, 0, 0]} barSize={40}>
              {subjectPerformanceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Son Aktiviteler - Dashboard ile aynı */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-6">Son Aktivitelerim</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentActivities.length > 0 ? (
            recentActivities.slice(0, 6).map((activity, idx) => {
              const isTopicCompletion = activity.type === 'Topic';
              return (
                <div 
                  key={idx}
                  className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                    isTopicCompletion 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/30' 
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0 ${
                      isTopicCompletion ? 'bg-green-500' : 'bg-blue-500'
                    }`}>
                      {isTopicCompletion ? '✓' : '📝'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 dark:text-gray-100 text-sm truncate">{activity.title}</h4>
                      {isTopicCompletion ? (
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {activity.topicTitle} tamamlandı
                        </p>
                      ) : (
                        <>
                          {activity.testTitle && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{activity.testTitle}</p>
                          )}
                          <p className="text-xs text-gray-500">{activity.correct}/{activity.total} doğru</p>
                        </>
                      )}
                      <p className="text-xs text-gray-400 mt-1 flex items-center">
                        <Clock className="w-3 h-3 mr-1" /> {activity.date}
                      </p>
                    </div>
                    <span className={`text-xl font-bold ${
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

export default AnalyticsView;
