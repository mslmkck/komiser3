

import React, { useState } from 'react';
import { UserAnalytics } from '../types';
import { Search, Mail, CheckCircle, XCircle, Eye, ShieldAlert, Lock, X, Activity, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface UsersListProps {
   users: UserAnalytics[];
   onMessageUser?: (userId: string) => void;
}

const UsersList: React.FC<UsersListProps> = ({ users, onMessageUser }) => {
   console.log('👥 UsersList render - users:', users?.length, users);

   const [searchTerm, setSearchTerm] = useState('');
   const [selectedUser, setSelectedUser] = useState<UserAnalytics | null>(null);

   const filteredUsers = users.filter(user =>
      (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
   );

   const handleAction = (action: string, user: UserAnalytics) => {
      if (action === 'message' && onMessageUser) {
         onMessageUser(user.id);
         setSelectedUser(null); // Close modal
         return;
      }
      alert(`${user.name} kullanıcısı için işlem başlatıldı: ${action}`);
      // Real implementation would call an API here
   };

   return (
      <div className="space-y-6 animate-fadeIn">
         {/* Header */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
               <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Öğrenci Yönetimi</h2>
               <p className="text-gray-500 mt-1">Kayıtlı öğrencilerin durumunu ve performansını yönetin.</p>
            </div>
            <div className="relative">
               <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
               <input
                  type="text"
                  placeholder="Öğrenci ara..."
                  className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-blue-500 w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
               />
            </div>
         </div>

         {/* Users Table */}
         <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 font-medium border-b border-gray-100 dark:border-gray-700">
                     <tr>
                        <th className="px-6 py-4">Öğrenci</th>
                        <th className="px-6 py-4">Durum</th>
                        <th className="px-6 py-4">Son Görülme</th>
                        <th className="px-6 py-4">Çözülen Soru</th>
                        <th className="px-6 py-4">Başarı</th>
                        <th className="px-6 py-4 text-right">İşlemler</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                     {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 dark:bg-gray-700 transition-colors cursor-pointer" onClick={() => setSelectedUser(user)}>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                                    {(user.name || 'U').charAt(0)}
                                 </div>
                                 <div>
                                    <p className="font-bold text-gray-900 dark:text-gray-100">{user.name}</p>
                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                       <Mail className="w-3 h-3" /> {user.email}
                                    </p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              {user.status === 'active' ? (
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                                    <CheckCircle className="w-3 h-3 mr-1" /> Aktif
                                 </span>
                              ) : (
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                    <XCircle className="w-3 h-3 mr-1" /> Pasif
                                 </span>
                              )}
                           </td>
                           <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{user.lastLogin}</td>
                           <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{user.totalQuestionsSolved}</td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="flex-1 w-24 bg-gray-100 rounded-full h-1.5">
                                    <div
                                       className={`h-1.5 rounded-full ${user.averageScore >= 70 ? 'bg-green-500' : user.averageScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                       style={{ width: `${user.averageScore}%` }}
                                    ></div>
                                 </div>
                                 <span className="font-bold text-gray-700 dark:text-gray-300 text-xs">%{user.averageScore}</span>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                 <Eye className="w-5 h-5" />
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         {/* User Detail Modal */}
         {selectedUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
               <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[90vh]">

                  {/* Modal Header */}
                  <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50 dark:bg-gray-700">
                     <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-md">
                           {(selectedUser.name || 'U').charAt(0)}
                        </div>
                        <div>
                           <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{selectedUser.name}</h2>
                           <p className="text-sm text-gray-500">{selectedUser.email}</p>
                           <div className="flex items-center gap-2 mt-1">
                              <span className={`w-2 h-2 rounded-full ${selectedUser.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                              <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">{selectedUser.status === 'active' ? 'Hesap Aktif' : 'Hesap Dondurulmuş'}</span>
                           </div>
                        </div>
                     </div>
                     <button onClick={() => setSelectedUser(null)} className="p-2 bg-white dark:bg-gray-800 rounded-full hover:bg-gray-100 border border-gray-200 dark:border-gray-700 transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                     </button>
                  </div>

                  {/* Modal Body */}
                  <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc]">
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Quick Stats */}
                        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                           <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <p className="text-xs text-gray-400 font-bold uppercase">Başarı Ort.</p>
                              <p className={`text-2xl font-bold ${selectedUser.averageScore > 70 ? 'text-green-600' : 'text-orange-600'}`}>%{selectedUser.averageScore}</p>
                           </div>
                           <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <p className="text-xs text-gray-400 font-bold uppercase">Çözülen Soru</p>
                              <p className="text-2xl font-bold text-blue-600">{selectedUser.totalQuestionsSolved}</p>
                           </div>
                           <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <p className="text-xs text-gray-400 font-bold uppercase">Son Giriş</p>
                              <p className="text-lg font-bold text-gray-700 dark:text-gray-300">{selectedUser.lastLogin}</p>
                           </div>
                           <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <p className="text-xs text-gray-400 font-bold uppercase">Risk Durumu</p>
                              <p className="text-lg font-bold text-gray-700 dark:text-gray-300">
                                 {selectedUser.averageScore < 50 ? <span className="text-red-500 flex items-center gap-1"><ShieldAlert className="w-4 h-4" /> Yüksek</span> : <span className="text-green-500 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Düşük</span>}
                              </p>
                           </div>
                        </div>

                        {/* Performance Chart */}
                        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                           <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                              <Activity className="w-4 h-4 mr-2 text-blue-500" /> Ders Bazlı Başarı Analizi
                           </h3>
                           <div className="h-64 w-full">
                              {selectedUser.subjectPerformance ? (
                                 <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={selectedUser.subjectPerformance} layout="vertical" margin={{ left: 20 }}>
                                       <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                       <XAxis type="number" domain={[0, 100]} hide />
                                       <YAxis dataKey="subjectTitle" type="category" width={120} tick={{ fontSize: 12 }} />
                                       <Tooltip cursor={{ fill: '#f8fafc' }} />
                                       <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={20}>
                                          {selectedUser.subjectPerformance.map((entry, index) => (
                                             <Cell key={`cell-${index}`} fill={entry.score > 70 ? '#22c55e' : entry.score > 50 ? '#eab308' : '#ef4444'} />
                                          ))}
                                       </Bar>
                                    </BarChart>
                                 </ResponsiveContainer>
                              ) : (
                                 <p className="text-center text-gray-400 py-10">Veri bulunamadı.</p>
                              )}
                           </div>
                        </div>

                        {/* Recent History & Actions */}
                        <div className="space-y-6">
                           <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                                 <Calendar className="w-4 h-4 mr-2 text-purple-500" /> Son Sınavlar
                              </h3>
                              <div className="space-y-3">
                                 {selectedUser.recentExams?.map((exam, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-50 last:border-0 pb-2 last:pb-0">
                                       <div>
                                          <p className="font-medium text-gray-800 dark:text-gray-200">{exam.title}</p>
                                          <p className="text-xs text-gray-400">{exam.date}</p>
                                       </div>
                                       <span className={`font-bold ${exam.score >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                                          {exam.score}
                                       </span>
                                    </div>
                                 ))}
                              </div>
                           </div>

                           <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Hesap Yönetimi</h3>
                              <div className="space-y-3">
                                 <button
                                    onClick={() => handleAction('message', selectedUser)}
                                    className="w-full py-2 px-4 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors flex items-center justify-center"
                                 >
                                    <Mail className="w-4 h-4 mr-2" /> Mesaj Gönder
                                 </button>
                                 <button
                                    onClick={() => handleAction('status_toggle', selectedUser)}
                                    className="w-full py-2 px-4 bg-gray-100 text-gray-700 dark:text-gray-300 hover:bg-gray-200 rounded-lg text-sm font-bold transition-colors flex items-center justify-center"
                                 >
                                    {selectedUser.status === 'active' ? 'Hesabı Dondur' : 'Hesabı Aktifleştir'}
                                 </button>
                                 <button
                                    onClick={() => handleAction('reset_password', selectedUser)}
                                    className="w-full py-2 px-4 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg text-sm font-bold transition-colors flex items-center justify-center"
                                 >
                                    <Lock className="w-4 h-4 mr-2" /> Şifre Sıfırla
                                 </button>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

               </div>
            </div>
         )}
      </div>
   );
};

export default UsersList;
