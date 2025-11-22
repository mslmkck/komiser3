import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, PieChart, Pie
} from 'recharts';
import { 
  TrendingUp, CheckCircle2, Target, Award, Calendar, Clock
} from 'lucide-react';
import { Subject } from '../types';

interface PerformanceViewProps {
  subjects: Subject[];
  userStats?: {
    totalQuestionsSolved: number;
    successRate: number;
    weeklyActivity: { day: string; count: number }[];
    recentActivities: any[];
  };
  userName?: string;
}

const PerformanceView: React.FC<PerformanceViewProps> = ({ subjects, userStats, userName }) => {
  console.log('🎯 PerformanceView RENDER:', { subjects: subjects?.length, userStats, userName });

  const totalQuestionsSolved = userStats?.totalQuestionsSolved || 0;
  const successRate = userStats?.successRate || 0;
  const weeklyActivity = userStats?.weeklyActivity || [];
  const recentActivities = userStats?.recentActivities || [];

  // Subject performance data for bar chart
  const performanceData = subjects.map(s => ({
    name: s.title.length > 15 ? s.title.substring(0, 12) + '...' : s.title,
    score: s.progress,
    color: s.color
  }));

  // Gauge data for success rate
  const gaugeData = [
    { name: 'Success', value: successRate, fill: '#10b981' },
    { name: 'Remaining', value: 100 - successRate, fill: '#e5e7eb' }
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-8 md:pb-0">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Performans Analizi
        </h1>
        <p className="text-gray-500">
          {userName ? `${userName}, ` : ''}Detaylı performans istatistiklerinizi buradan takip edebilirsiniz.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Çözülen Soru</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{totalQuestionsSolved}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Başarı Oranı</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">%{successRate}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Tamamlanan Ders</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {subjects.filter(s => s.progress >= 80).length}/{subjects.length}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Bugün Çözülen</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {weeklyActivity[weeklyActivity.length - 1]?.count || 0}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
        {/* Success Rate Gauge */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Genel Başarı</h3>
            <div className="bg-green-50 dark:bg-green-900/30 p-1.5 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center" style={{ height: '200px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={gaugeData}
                  cx="50%"
                  cy="70%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {gaugeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <div className="text-center mt-[-60px]">
              <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">%{successRate}</span>
              <p className="text-sm text-gray-400 mt-1">Ortalama Net</p>
            </div>
          </div>
        </div>

        {/* Weekly Activity */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Haftalık Aktivite</h3>
            <div className="bg-blue-50 dark:bg-blue-900/30 p-1.5 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          
          <div className="mb-4">
            <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{totalQuestionsSolved}</span>
            <span className="text-sm text-gray-500 ml-2">Toplam Soru</span>
          </div>

          <ResponsiveContainer width="100%" height={96}>
            <AreaChart data={weeklyActivity}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorCount)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Chart and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
        {/* Subject Performance Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-6">Derslere Göre Performans</h3>
          <ResponsiveContainer width="100%" height={288}>
            <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 12 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 12 }} 
              />
              <Tooltip />
              <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={40}>
                {performanceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activities */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Son Aktiviteler</h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, idx) => {
                const isTopicCompletion = activity.type === 'Topic';
                return (
                  <div key={idx} className={`p-3 rounded-xl border ${
                    isTopicCompletion 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-100' 
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                        isTopicCompletion ? 'bg-green-500' : 'bg-blue-500'
                      }`}>
                        {isTopicCompletion ? '✓' : '📝'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm">{activity.title}</h4>
                        {isTopicCompletion ? (
                          <p className="text-xs text-gray-600">{activity.topicTitle} tamamlandı</p>
                        ) : (
                          <>
                            {activity.testTitle && <p className="text-xs text-gray-600">{activity.testTitle}</p>}
                            <p className="text-xs text-gray-500">{activity.correct}/{activity.total} doğru</p>
                          </>
                        )}
                        <span className="text-xs text-gray-400">{activity.date}</span>
                      </div>
                      <span className={`font-bold ${
                        isTopicCompletion ? 'text-green-600 text-2xl' : 'text-blue-600'
                      }`}>
                        {activity.score}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Henüz aktivite yok</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceView;
