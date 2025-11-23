
import React from 'react';
import { LayoutDashboard, BookOpen, PenTool, CalendarDays, Settings, HelpCircle, Hexagon, FileQuestion, Users, MessageSquare, TrendingUp } from 'lucide-react';
import { ViewState, UserRole } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isMobileMenuOpen: boolean;
  userRole?: UserRole;
  closeMobileMenu?: () => void;
  unreadMessageCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isMobileMenuOpen, userRole = 'student', closeMobileMenu, unreadMessageCount = 0 }) => {
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Ana Sayfa', icon: LayoutDashboard },
    { id: ViewState.SUBJECTS, label: 'Derslerim', icon: BookOpen },
    { id: ViewState.TEST_SELECTION, label: 'Testlerim', icon: FileQuestion }, 
    { id: ViewState.PRACTICE_EXAMS, label: 'Deneme Sınavları', icon: PenTool },
    // Student Only Item
    ...(userRole === 'student' ? [{ id: ViewState.STATISTICS, label: 'İstatistiklerim', icon: TrendingUp }] : []),
    { id: ViewState.STATS, label: 'Takvim', icon: CalendarDays },
    // Admin Only Item
    ...(userRole === 'admin' ? [{ id: ViewState.USERS, label: 'Öğrenciler', icon: Users }] : []),
    { id: ViewState.PROFILE, label: 'Ayarlar', icon: Settings },
  ];

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-30 w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out shadow-lg md:shadow-none
    ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
    md:relative md:translate-x-0 flex flex-col
  `;

  return (
    <aside className={sidebarClasses}>
      <div className="flex items-center h-20 border-b border-gray-100 dark:border-gray-700 px-8">
        <Hexagon className="w-8 h-8 text-blue-600 fill-blue-600 mr-3" />
        <span className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Eğitim Platformu</span>
      </div>

      <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
        <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-4">Menü</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                closeMobileMenu?.();
              }}
              className={`flex items-center w-full px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
        
        <div className="mt-8 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-4">Diğer</div>
        <button 
          onClick={() => {
            setView(ViewState.MESSAGES);
            closeMobileMenu?.();
          }}
          className={`flex items-center w-full px-4 py-3.5 rounded-xl transition-all duration-200 group ${
            currentView === ViewState.MESSAGES
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
            <HelpCircle className={`w-5 h-5 mr-3 ${currentView === ViewState.MESSAGES ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
            <span className="font-medium flex-1">Yardım Merkezi</span>
            {unreadMessageCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                {unreadMessageCount}
              </span>
            )}
        </button>
      </nav>
      
      {/* Bottom Banner */}
      <div className="p-6 border-t border-gray-100 dark:border-gray-700">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white relative overflow-hidden shadow-lg">
           <div className="absolute top-0 right-0 -mt-2 -mr-2 w-16 h-16 bg-white opacity-10 rounded-full"></div>
           <div className="absolute bottom-0 left-0 -mb-2 -ml-2 w-12 h-12 bg-white opacity-10 rounded-full"></div>
           
           <h4 className="font-bold mb-1 relative z-10">Pro Üyelik</h4>
           <p className="text-xs text-blue-100 mb-3 relative z-10 opacity-90">Tüm özelliklere sınırsız erişim sağlayın.</p>
           <button className="w-full py-2 bg-white text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-50 transition-colors relative z-10">
              Yükselt
           </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;