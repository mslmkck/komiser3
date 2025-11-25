import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  ClipboardList,
  BarChart2,
  Calendar,
  Settings,
  HelpCircle,
  Layers,
  Users
} from 'lucide-react';
import { ViewState, UserRole } from '../src/types';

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
    { id: ViewState.PRACTICE_EXAMS, label: 'Deneme Sınavları', icon: ClipboardList },
    { id: ViewState.ANALYTICS, label: 'Analiz', icon: BarChart2 },
    { id: ViewState.STATS, label: 'Takvim', icon: Calendar },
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
      {/* Logo */}
      <div className="flex items-center h-24 px-8">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-indigo-200 dark:shadow-none">
          <Layers className="w-6 h-6 text-white" />
        </div>
        <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Eğitim</span>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-4 mt-2">Menü</div>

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
              className={`flex items-center w-full px-4 py-3.5 rounded-2xl transition-all duration-200 group font-medium ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              <Icon className={`w-5 h-5 mr-3 transition-colors ${isActive
                  ? 'text-indigo-600 dark:text-indigo-300'
                  : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                }`} />
              <span>{item.label}</span>

              {/* Aktif İndikatörü */}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400"></div>
              )}
            </button>
          );
        })}

        <div className="mt-8 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-4">Diğer</div>

        <button
          onClick={() => {
            setView(ViewState.MESSAGES);
            closeMobileMenu?.();
          }}
          className={`flex items-center w-full px-4 py-3.5 rounded-2xl transition-all duration-200 group font-medium ${currentView === ViewState.MESSAGES
              ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
        >
          <HelpCircle className={`w-5 h-5 mr-3 transition-colors ${currentView === ViewState.MESSAGES
              ? 'text-indigo-600 dark:text-indigo-300'
              : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'
            }`} />
          <span className="flex-1 text-left">Yardım Merkezi</span>
          {unreadMessageCount > 0 && (
            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full shadow-sm shadow-red-200">
              {unreadMessageCount}
            </span>
          )}
        </button>
      </nav>

      {/* Pro Üyelik Kartı */}
      <div className="p-6">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-6 text-white text-center relative overflow-hidden shadow-xl shadow-indigo-200 dark:shadow-none">
          {/* Dekoratif Daireler */}
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-20 h-20 bg-white opacity-10 rounded-full blur-xl"></div>

          <h4 className="text-lg font-bold mb-2 relative z-10">Pro Üyelik</h4>
          <p className="text-xs text-indigo-100 mb-4 relative z-10 opacity-90 leading-relaxed">
            Tüm özelliklere sınırsız erişim sağlayın.
          </p>
          <button className="w-full py-3 bg-white text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors relative z-10 shadow-sm">
            Yükselt
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;