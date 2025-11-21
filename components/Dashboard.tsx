import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, PieChart, Pie
} from 'recharts';
import { 
  MonitorPlay, FileQuestion, ClipboardList, StickyNote, 
  CheckCircle2, Clock, TrendingUp, BellRing, Calendar,
  Shield, AlertTriangle, Plus, Trash2, FileText, Users, MessageSquareWarning
} from 'lucide-react';
import { Subject, ViewState, Announcement, UserRole, QuestionReport } from '../types';

interface DashboardProps {
  subjects: Subject[];
  setView: (view: ViewState) => void;
  daysLeft: number | null;
  announcements: Announcement[];
  userRole: UserRole;
  onAddAnnouncement: (title: string, type: 'exam' | 'system' | 'content') => void;
  onDeleteAnnouncement: (id: number) => void;
  pendingReports?: QuestionReport[];
  onNavigateToCalendar?: () => void;
  userStats?: {
    totalQuestionsSolved: number;
    successRate: number;
    weeklyActivity: { day: string; count: number }[];
    recentActivities?: any[];
  };
  userName?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  subjects, 
  setView, 
  daysLeft, 
  announcements, 
  userRole, 
  onAddAnnouncement, 
  onDeleteAnnouncement, 
  pendingReports = [],
  onNavigateToCalendar,
  userStats,
  userName
}) => {
  const isAdmin = userRole === 'admin';

  // State for Admin Announcement Form
  const [newAnnounceTitle, setNewAnnounceTitle] = useState('');
  const [newAnnounceType, setNewAnnounceType] = useState<'exam' | 'system' | 'content'>('system');

  // --- COMMON DATA & FUNCTIONS ---

  const getRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Az önce';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} dk önce`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} saat önce`;
    return `${Math.floor(diffInSeconds / 86400)} gün önce`;
  };

  const getAnnouncementStyles = (type: string) => {
    switch(type) {
      case 'exam': return { bg: 'bg-green-50/30', border: 'border-green-100', badgeBg: 'bg-green-100', badgeText: 'text-green-700', hoverText: 'group-hover:text-green-700', label: 'Sınav' };
      case 'system': return { bg: 'bg-blue-50/30', border: 'border-blue-100', badgeBg: 'bg-blue-100', badgeText: 'text-blue-700', hoverText: 'group-hover:text-blue-700', label: 'Sistem' };
      case 'content': return { bg: 'bg-purple-50/30', border: 'border-purple-100', badgeBg: 'bg-purple-100', badgeText: 'text-purple-700', hoverText: 'group-hover:text-purple-700', label: 'İçerik' };
      default: return { bg: 'bg-gray-50', border: 'border-gray-100 dark:border-gray-700', badgeBg: 'bg-gray-200', badgeText: 'text-gray-700', hoverText: 'text-gray-900 dark:text-gray-100', label: 'Duyuru' };
    }
  };

  const handleAdminAddAnnounce = () => {
    if (!newAnnounceTitle) return;
    onAddAnnouncement(newAnnounceTitle, newAnnounceType);
    setNewAnnounceTitle('');
  };

  // --- ADMIN DASHBOARD RENDER ---

  if (isAdmin) {
    const totalQuestions = subjects.reduce((acc, s) => acc + (s.questions?.length || 0), 0);
    const emptySubjects = subjects.filter(s => !s.questions || s.questions.length === 0).length;
    
    return (
      <div className="space-y-8 animate-fadeIn">
        {/* Admin Welcome */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-purple-100 shadow-sm bg-gradient-to-r from-white to-purple-50/30 flex flex-col md:flex-row items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded uppercase">Yönetici Paneli</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Sistem Durumu</h1>
            <p className="text-gray-500">Platform içeriğini ve duyuruları buradan yönetebilirsiniz.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-4">
             <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm text-center min-w-[120px]">
                <p className="text-xs text-gray-400 font-bold uppercase">Toplam Soru</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{totalQuestions}</p>
             </div>
             <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm text-center min-w-[120px]">
                <p className="text-xs text-gray-400 font-bold uppercase">Ders Sayısı</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{subjects.length}</p>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column */}
          <div className="space-y-8">
            {/* Content Health */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-gray-400" /> İçerik Sağlığı
                </h3>
                {emptySubjects > 0 && (
                  <span className="px-3 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-full flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1" /> {emptySubjects} Ders Boş
                  </span>
                )}
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-400 uppercase bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Ders Adı</th>
                      <th className="px-4 py-3">Soru Sayısı</th>
                      <th className="px-4 py-3 rounded-r-lg">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {subjects.map(subject => {
                      const qCount = subject.questions?.length || 0;
                      const isLow = qCount < 10;
                      return (
                        <tr key={subject.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-200">{subject.title}</td>
                          <td className="px-4 py-3">{qCount}</td>
                          <td className="px-4 py-3">
                            {isLow ? (
                              <span className="text-red-500 font-bold text-xs flex items-center">
                                <AlertTriangle className="w-3 h-3 mr-1" /> Yetersiz
                              </span>
                            ) : (
                              <span className="text-green-500 font-bold text-xs flex items-center">
                                <CheckCircle2 className="w-3 h-3 mr-1" /> İyi
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

             {/* Pending Reports */}
             <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center">
                      <MessageSquareWarning className="w-5 h-5 mr-2 text-gray-400" /> Bekleyen Bildirimler
                   </h3>
                   <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold">
                      {pendingReports.length} Adet
                   </span>
                </div>
                {pendingReports.length === 0 ? (
                  <p className="text-sm text-gray-500">İncelenecek hata bildirimi yok.</p>
                ) : (
                  <div className="space-y-3">
                     {pendingReports.slice(0, 3).map(report => (
                        <div key={report.id} className="p-3 bg-orange-50 border border-orange-100 rounded-xl">
                           <div className="flex justify-between text-xs text-orange-800 mb-1 font-bold">
                              <span>{report.userName}</span>
                              <span>{new Date(report.date).toLocaleDateString('tr-TR')}</span>
                           </div>
                           <p className="text-sm text-gray-800 dark:text-gray-200 font-medium mb-1 line-clamp-1">Soru: {report.questionText}</p>
                           <p className="text-xs text-gray-500 italic">" {report.reason} "</p>
                        </div>
                     ))}
                     {pendingReports.length > 3 && (
                        <button className="w-full text-center text-xs text-blue-600 font-bold hover:underline">
                           Tümünü Gör
                        </button>
                     )}
                  </div>
                )}
             </div>
          </div>

          {/* Right Column - Announcement Management */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-6 flex items-center">
              <BellRing className="w-5 h-5 mr-2 text-gray-400" /> Duyuru Yönetimi
            </h3>
            
            <div className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
               <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Yeni Duyuru Ekle</label>
               <div className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="Duyuru başlığı..." 
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-400"
                    value={newAnnounceTitle}
                    onChange={e => setNewAnnounceTitle(e.target.value)}
                  />
                  <div className="flex gap-2">
                     <select 
                       className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 outline-none"
                       value={newAnnounceType}
                       onChange={e => setNewAnnounceType(e.target.value as any)}
                     >
                        <option value="system">Sistem</option>
                        <option value="exam">Sınav</option>
                        <option value="content">İçerik</option>
                     </select>
                     <button 
                       onClick={handleAdminAddAnnounce}
                       className="flex-1 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700 transition-colors flex items-center justify-center"
                     >
                       <Plus className="w-4 h-4 mr-2" /> Yayınla
                     </button>
                  </div>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[400px] custom-scrollbar">
               <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Yayındaki Duyurular</h4>
               <div className="space-y-2">
                 {announcements.map(ann => (
                   <div key={ann.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg hover:border-red-200 group transition-colors">
                      <div className="flex items-center gap-3 overflow-hidden">
                         <span className={`w-2 h-2 rounded-full flex-shrink-0 ${ann.type === 'exam' ? 'bg-green-500' : ann.type === 'system' ? 'bg-blue-500' : 'bg-purple-500'}`}></span>
                         <p className="text-sm text-gray-700 truncate">{ann.title}</p>
                      </div>
                      <button 
                        onClick={() => onDeleteAnnouncement(ann.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                   </div>
                 ))}
               </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // --- STUDENT DASHBOARD RENDER ---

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

  const QuickActionCard = ({ icon: Icon, title, subtitle, color, bg, onClick }: any) => (
    <button 
      onClick={onClick}
      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-200 flex flex-col items-center text-center group w-full"
    >
      <div className={`p-4 rounded-full mb-4 transition-transform group-hover:scale-110 duration-300 ${bg}`}>
        <Icon className={`w-8 h-8 ${color}`} />
      </div>
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </button>
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm bg-gradient-to-r from-white to-blue-50/30">
        <div>
           <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Merhaba, {userName || '��renci'}! 👋</h1>
           <p className="text-gray-500">Bugünkü hedeflerine ulaşmak için harika bir gün.</p>
        </div>
        <div 
          className="mt-4 md:mt-0 flex items-center gap-3 bg-white dark:bg-gray-800 border border-blue-100 px-5 py-3 rounded-xl shadow-sm cursor-pointer hover:bg-blue-50 transition-all group"
          onClick={onNavigateToCalendar}
          title="Sınav tarihini düzenlemek için tıklayın"
        >
           <div className="bg-blue-100 p-2 rounded-lg group-hover:scale-110 transition-transform">
             <Clock className="w-5 h-5 text-blue-600" />
           </div>
           <div>
             <span className="block text-xs text-gray-500 font-bold uppercase">Sınava Kalan</span>
             {daysLeft !== null ? (
               <span className="block text-blue-800 font-bold text-lg">{daysLeft} Gün</span>
             ) : (
               <span className="block text-gray-400 font-bold text-sm mt-1 group-hover:text-blue-600">Tarih Belirle</span>
             )}
           </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <QuickActionCard 
          icon={MonitorPlay} 
          title="Derslerim" 
          subtitle="Video dersler ve notlar" 
          color="text-blue-600" 
          bg="bg-blue-100"
          onClick={() => setView(ViewState.SUBJECTS)}
        />
        <QuickActionCard 
          icon={FileQuestion} 
          title="Testlerim" 
          subtitle="Konu bazlı test çöz" 
          color="text-red-600" 
          bg="bg-red-100"
          onClick={() => setView(ViewState.TEST_SELECTION)}
        />
        <QuickActionCard 
          icon={ClipboardList} 
          title="Denemelerim" 
          subtitle="Genel sınav provası" 
          color="text-green-600" 
          bg="bg-green-100"
          onClick={() => setView(ViewState.QUIZ)}
        />
        <QuickActionCard 
          icon={StickyNote} 
          title="Notlarım" 
          subtitle="Kişisel notlarını incele" 
          color="text-orange-600" 
          bg="bg-orange-100"
          onClick={() => setView(ViewState.NOTES)}
        />
      </div>

      {/* Statistics and Updates Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* General Success Stat (Gauge Chart) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
           <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Genel Başarı</h3>
              <div className="bg-green-50 p-1.5 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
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
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Çözülen Sorular</h3>
              <div className="bg-blue-50 p-1.5 rounded-lg">
                 <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
           </div>
           
           <div className="flex items-end gap-2 mb-4">
              <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">{totalQuestionsSolved}</span>
              <span className="text-sm text-gray-500 mb-1.5">Soru</span>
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

        {/* Announcements (Card Style) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Güncel Duyurular</h3>
            <button className="bg-gray-50 hover:bg-gray-100 p-2 rounded-lg transition-colors">
               <BellRing className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          
          <div className="space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar max-h-[240px]">
            
            {announcements.map((ann) => {
               const style = getAnnouncementStyles(ann.type);
               return (
                <div key={ann.id} className={`group p-3 rounded-xl border ${style.border} ${style.bg} hover:bg-opacity-50 transition-all cursor-pointer`}>
                  <div className="flex justify-between items-start mb-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${style.badgeBg} ${style.badgeText} uppercase tracking-wide`}>
                        {style.label}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center">
                        <Calendar className="w-3 h-3 mr-1"/> {getRelativeTime(ann.date)}
                    </span>
                  </div>
                  <p className={`text-sm font-bold text-gray-800 dark:text-gray-200 ${style.hoverText} transition-colors`}>{ann.title}</p>
                </div>
               );
            })}

            {announcements.length === 0 && (
               <div className="text-center text-gray-400 py-8">
                  <p className="text-sm">Henüz duyuru yok.</p>
               </div>
            )}

          </div>
          
          <button className="w-full mt-4 py-2 text-xs font-bold text-gray-500 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">
            Tümünü Görüntüle
          </button>
        </div>

      </div>

      {/* Performance and Activities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Derslere Göre Performans</h3>
             <div className="flex gap-2">
               <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">Haftalık</span>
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
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Son Aktivitelerim</h3>
          <div className="space-y-4">
            {userStats?.recentActivities && userStats.recentActivities.length > 0 ? (
              userStats.recentActivities.map((activity, idx) => {
                const isTopicCompletion = activity.type === 'Topic';
                return (
                  <div key={idx} className={`flex items-center justify-between p-4 rounded-xl hover:bg-opacity-80 transition-colors group ${
                    isTopicCompletion 
                      ? 'bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30' 
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}>
                     <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          isTopicCompletion ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                           {isTopicCompletion ? '✓' : 'Q'}
                        </div>
                        <div>
                           <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm line-clamp-1">{activity.title}</h4>
                           <p className="text-xs text-gray-500 dark:text-gray-400">
                             {isTopicCompletion 
                               ? `${activity.topicTitle || 'Konu'} • ${activity.date}`
                               : `${activity.correct}/${activity.total} doğru • ${activity.date}`
                             }
                           </p>
                        </div>
                     </div>
                     <div className="text-right shrink-0 ml-2">
                        <span className={`block font-bold text-sm ${
                          isTopicCompletion 
                            ? 'text-green-600 dark:text-green-400 text-xl' 
                            : 'text-gray-900 dark:text-gray-100'
                        }`}>
                          {activity.score}
                        </span>
                     </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">Henüz quiz çözmediniz.</p>
                <p className="text-xs mt-2">Quiz çözdükçe aktiviteleriniz burada görünecek.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

