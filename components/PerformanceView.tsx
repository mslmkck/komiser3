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
  console.log('PerformanceView render:', { subjects: subjects?.length, userStats, userName });
  
  // Bar Chart Data (Subject Performance)
  const performanceData = subjects.map(s => ({
    name: s.title.split(' ')[0], // First word only for label
    score: s.progress,
    color: s.color
  }));

  // Gerçek veriler veya varsayılan değerler
  const weeklyActivityData = userStats?.weeklyActivity || [
    { day: 'Pzt', count: 0 },
    { day: 'Sal', count: 0 },
    { day: 'Çar', count: 0 },
    { day: 'Per', count: 0 },
    { day: 'Cum', count: 0 },
    { day: 'Cmt', count: 0 },
    { day: 'Paz', count: 0 },
  ];

  // Gauge Data (Success Rate)
  const successRate = userStats?.successRate || 0;
  const gaugeData = [
    { name: 'Completed', value: successRate, fill: '#10b981' }, // Green
    { name: 'Remaining', value: 100 - successRate, fill: '#e5e7eb' }, // Gray
  ];

  const totalQuestionsSolved = userStats?.totalQuestionsSolved || 0;

  // Veri yok uyarısı
  if (!subjects || subjects.length === 0) {
    return (
      <div className="space-y-6 md:space-y-8 animate-fadeIn pb-8 md:pb-0">
        <div className="bg-white dark:bg-gray-800 p-8 md:p-12 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm text-center">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300 opacity-50" />
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Performans Verileri Yükleniyor...
          </h2>
          <p className="text-gray-500 mb-4">
            Verileriniz yüklenirken lütfen bekleyin.
          </p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    );
  }

  // Hiç quiz çözülmemişse
  if (totalQuestionsSolved === 0 && (!userStats?.recentActivities || userStats.recentActivities.length === 0)) {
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

        {/* Empty State */}
        <div className="bg-white dark:bg-gray-800 p-8 md:p-12 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
            Henüz Quiz Çözmediniz
          </h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Quiz çözmeye başladığınızda performans istatistikleriniz burada görünecek.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Test Çözmeye Başla
            </button>
            <button className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              Deneme Sınavı Çöz
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            {weeklyActivityData[weeklyActivityData.length - 1]?.count || 0}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
        
        {/* General Success Stat (Gauge Chart) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
           <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Genel Başarı</h3>
              <div className="bg-green-50 dark:bg-green-900/30 p-1.5 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
           </div>
           
           <div className="flex-1 flex flex-col items-center justify-center relative" style={{ minHeight: '200px', height: '200px' }}>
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
              
              <div className="absolute bottom-10 flex flex-col items-center">
                <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">%{successRate}</span>
                <span className="text-sm text-gray-400 font-medium">Ortalama Net</span>
              </div>
           </div>
           
           <p className="text-center text-sm text-gray-500 mt-[-20px]">
             {totalQuestionsSolved > 0 
               ? `${totalQuestionsSolved} soru çözüldü` 
               : 'Henüz soru çözülmedi'}
           </p>
        </div>

        {/* Questions Solved Stat (Sparkline) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
           <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Haftalık Aktivite</h3>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-1.5 rounded-lg">
                 <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
           </div>
           
           <div className="flex items-end gap-2 mb-4">
              <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{totalQuestionsSolved}</span>
              <span className="text-sm text-gray-500 mb-1.5">Toplam Soru</span>
           </div>

           <div className="w-full mb-4" style={{ height: '96px' }}>
             <ResponsiveContainer width="100%" height={96}>
               <AreaChart data={weeklyActivityData}>
                 <defs>
                   <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                    cursor={{ stroke: '#9ca3af', strokeDasharray: '3 3' }}
                 />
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

           {userStats?.weeklyActivity && userStats.weeklyActivity.length > 0 && (
             <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 flex justify-between items-center text-sm">
               <span className="text-gray-600 dark:text-gray-400">Bugünkü Performans</span>
               <span className="font-bold text-blue-600 dark:text-blue-400">
                 {userStats.weeklyActivity[userStats.weeklyActivity.length - 1]?.count > 0 
                   ? `+${userStats.weeklyActivity[userStats.weeklyActivity.length - 1].count} Soru`
                   : 'Henüz soru çözülmedi'}
               </span>
             </div>
           )}
        </div>
      </div>

      {/* Performance and Activities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8 mb-8">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Derslere Göre Performans</h3>
             <div className="flex gap-2">
               <span className="text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">Haftalık</span>
             </div>
          </div>
          <div className="w-full" style={{ height: '288px' }}>
            <ResponsiveContainer width="100%" height={288}>
              <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f9fafb' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={40}>
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-base md:text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Son Aktivitelerim</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
            {userStats?.recentActivities && userStats.recentActivities.length > 0 ? (
              userStats.recentActivities.map((activity, idx) => {
                const isTopicCompletion = activity.type === 'Topic';
                return (
                  <div key={idx} className={`p-3 md:p-3.5 rounded-xl border transition-all hover:shadow-sm ${
                    isTopicCompletion 
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30' 
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30'
                  }`}>
                     <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${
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
                               {activity.topicTitle || 'Konu'} tamamlandı
                             </p>
                           ) : (
                             <>
                               {activity.testTitle && (
                                 <p className="text-xs text-gray-600 dark:text-gray-400 font-medium truncate mb-1">
                                   {activity.testTitle}
                                 </p>
                               )}
                               <p className="text-xs text-gray-500 dark:text-gray-500">
                                 {activity.correct}/{activity.total} doğru
                               </p>
                             </>
                           )}
                           <div className="flex items-center gap-2 mt-1.5">
                             <span className="text-[10px] text-gray-400 flex items-center">
                               <Clock className="w-3 h-3 mr-1"/> {activity.date}
                             </span>
                           </div>
                        </div>
                        <div className="text-right shrink-0">
                           <span className={`block font-bold ${
                             isTopicCompletion 
                               ? 'text-green-600 dark:text-green-400 text-2xl' 
                               : 'text-blue-600 dark:text-blue-400 text-lg'
                           }`}>
                             {activity.score}
                           </span>
                        </div>
                     </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Henüz aktivite yok.</p>
                <p className="text-xs mt-2">Quiz çözdükçe aktiviteleriniz burada görünecek.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceView;
