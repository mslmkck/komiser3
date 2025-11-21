
import React, { useState } from 'react';
import { User, Bell, Lock, Shield, Save } from 'lucide-react';
import { UserRole, UserProfile } from '../types';

interface SettingsViewProps {
  userRole: UserRole;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ userRole, userProfile, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState(userProfile);

  const handleSave = () => {
    onUpdateProfile(formData);
    alert('Ayarlar kaydedildi.');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden min-h-[600px] flex flex-col md:flex-row">
       {/* Sidebar */}
       <div className="w-full md:w-64 bg-gray-50 dark:bg-gray-700 border-r border-gray-200 dark:border-gray-700 p-4">
          <div className="mb-8 px-2">
             <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Ayarlar</h2>
             <p className="text-xs text-gray-500">Hesap tercihlerinizi yönetin.</p>
          </div>
          <nav className="space-y-1">
             <button 
               onClick={() => setActiveTab('profile')}
               className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'profile' ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100'}`}
             >
                <User className="w-4 h-4 mr-3" /> Profil Bilgileri
             </button>
             <button 
               onClick={() => setActiveTab('notifications')}
               className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'notifications' ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100'}`}
             >
                <Bell className="w-4 h-4 mr-3" /> Bildirimler
             </button>
             <button 
               onClick={() => setActiveTab('security')}
               className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'security' ? 'bg-white dark:bg-gray-800 text-blue-600 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100'}`}
             >
                <Lock className="w-4 h-4 mr-3" /> Şifre ve Güvenlik
             </button>
          </nav>
       </div>

       {/* Content */}
       <div className="flex-1 p-8">
          {activeTab === 'profile' && (
             <div className="max-w-xl animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Profil Bilgileri</h3>
                
                <div className="flex items-center gap-6 mb-8">
                   <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden ring-4 ring-white shadow-md">
                      <img src={formData.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                   </div>
                   <div>
                      <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-gray-700 transition-colors">Fotoğraf Değiştir</button>
                      <p className="text-xs text-gray-400 mt-2">JPG, GIF veya PNG. Maks 1MB.</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ad Soyad</label>
                         <input 
                           type="text" 
                           value={formData.name} 
                           onChange={e => setFormData({...formData, name: e.target.value})}
                           className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" 
                        />
                      </div>
                      <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kullanıcı Rolü</label>
                         <div className="w-full p-2.5 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-500 flex items-center">
                            <Shield className="w-4 h-4 mr-2 text-gray-400" />
                            {userRole === 'admin' ? 'Yönetici (Admin)' : 'Öğrenci'}
                         </div>
                      </div>
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-posta Adresi</label>
                      <input 
                        type="email" 
                        value={formData.email} 
                        onChange={e => setFormData({...formData, email: e.target.value})}
                        className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none" 
                      />
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                   <button onClick={handleSave} className="flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm">
                      <Save className="w-4 h-4 mr-2" /> Değişiklikleri Kaydet
                   </button>
                </div>
             </div>
          )}

          {activeTab === 'notifications' && (
             <div className="max-w-xl animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Bildirim Tercihleri</h3>
                <div className="space-y-4">
                   {['Yeni sınav duyuruları', 'Ders hatırlatıcıları', 'Sistem güncellemeleri', 'E-posta bülteni'].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                         <span className="text-gray-700 dark:text-gray-300 font-medium">{item}</span>
                         <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                         </label>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'security' && (
             <div className="max-w-xl animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Şifre Değiştir</h3>
                <div className="space-y-4">
                   <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mevcut Şifre</label>
                      <input type="password" className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" placeholder="••••••••" />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Yeni Şifre</label>
                      <input type="password" className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" placeholder="Yeni şifrenizi girin" />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Yeni Şifre (Tekrar)</label>
                      <input type="password" className="w-full p-2.5 border border-gray-300 rounded-lg text-sm outline-none" placeholder="Yeni şifrenizi onaylayın" />
                   </div>
                   <button className="mt-4 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors font-medium">
                      Şifreyi Güncelle
                   </button>
                </div>
             </div>
          )}
       </div>
    </div>
  );
};

export default SettingsView;

