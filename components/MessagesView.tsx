import React, { useState, useRef, useEffect } from 'react';
import { Message, UserRole, UserAnalytics } from '../types';
import { Send, Search, User, Clock, CheckCheck, Shield } from 'lucide-react';
import { supabase } from '../src/lib/supabase';

interface MessagesViewProps {
  userRole: UserRole;
  currentUserId: string;
  messages: Message[];
  users?: UserAnalytics[]; // Only for Admin
  onSendMessage: (receiverId: string, content: string) => void;
  initialSelectedUserId?: string | null;
  onMessagesRead?: () => void; // Callback when messages are marked as read
}

const MessagesView: React.FC<MessagesViewProps> = ({ 
  userRole, 
  currentUserId, 
  messages, 
  users, 
  onSendMessage,
  initialSelectedUserId,
  onMessagesRead
}) => {
  const [selectedChatUser, setSelectedChatUser] = useState<string | null>(initialSelectedUserId || null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isAdmin = userRole === 'admin';

  // For student, find the admin user from users list
  const adminUser = !isAdmin && users && users.length > 0 ? users[0] : null;
  
  // For student, the chat partner is always the admin user
  const activeChatPartnerId = isAdmin ? selectedChatUser : (adminUser?.id || null);

  // Filter messages for the active conversation
  const activeMessages = messages.filter(m => 
    (m.senderId === currentUserId && m.receiverId === activeChatPartnerId) ||
    (m.senderId === activeChatPartnerId && m.receiverId === currentUserId)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Mesajları okundu olarak işaretle
  React.useEffect(() => {
    if (!activeChatPartnerId || !currentUserId) return;
    
    const markMessagesAsRead = async () => {
      const unreadMessages = activeMessages.filter(m => 
        !m.isRead && m.receiverId === currentUserId
      );
      
      if (unreadMessages.length === 0) return;
      
      try {
        console.log('Marking messages as read:', unreadMessages.map(m => m.id));
        
        // Her mesajı tek tek güncelle (daha güvenli)
        const updatePromises = unreadMessages.map(msg => 
          supabase
            .from('messages')
            .update({ is_read: true })
            .eq('id', msg.id)
        );
        
        const results = await Promise.all(updatePromises);
        
        // Hata kontrolü
        const errors = results.filter(r => r.error);
        if (errors.length > 0) {
          console.error('Some messages could not be marked as read:', errors);
        } else {
          console.log('✅ All messages marked as read');
          // Mesajlar okundu olarak işaretlendi, state'i güncelle
          if (onMessagesRead) {
            onMessagesRead();
          }
        }
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    };
    
    markMessagesAsRead();
  }, [activeChatPartnerId, activeMessages.length, onMessagesRead]);

  // Get unique user IDs who have messaged (for Admin sidebar)
  const conversationUserIds = Array.from(new Set(
    messages.filter(m => m.senderId !== 'admin').map(m => m.senderId).concat(
      messages.filter(m => m.receiverId !== 'admin').map(m => m.receiverId)
    )
  ));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  useEffect(() => {
    if(initialSelectedUserId) {
        setSelectedChatUser(initialSelectedUserId);
    } else if (isAdmin && conversationUserIds.length > 0 && !selectedChatUser) {
        // Default to first conversation if none selected
        setSelectedChatUser(conversationUserIds[0]);
    }
  }, [initialSelectedUserId, isAdmin]);


  const handleSend = () => {
    if (!newMessage.trim() || !activeChatPartnerId) return;
    onSendMessage(activeChatPartnerId, newMessage);
    setNewMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] md:h-[calc(100vh-140px)] bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col md:flex-row animate-fadeIn">
      
      {/* Sidebar (Contact List) - Only visible for Admin */}
      {isAdmin && (
        <div className="w-full md:w-80 bg-gray-50 dark:bg-gray-700 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <h2 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Mesajlar</h2>
            <div className="relative">
               <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
               <input type="text" placeholder="Ara..." className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-200 outline-none" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {conversationUserIds.map(userId => {
               const user = users?.find(u => u.id === userId);
               const lastMsg = messages.filter(m => m.senderId === userId || m.receiverId === userId)
                              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
               
               return (
                <button 
                  key={userId}
                  onClick={() => setSelectedChatUser(userId)}
                  className={`w-full p-4 flex items-start gap-3 border-b border-gray-100 dark:border-gray-700 transition-colors hover:bg-white dark:bg-gray-800 ${selectedChatUser === userId ? 'bg-white dark:bg-gray-800 border-l-4 border-l-blue-600 shadow-sm' : ''}`}
                >
                   <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm">
                      {user?.name.charAt(0) || 'U'}
                   </div>
                   <div className="flex-1 text-left overflow-hidden">
                      <div className="flex justify-between items-center mb-1">
                         <span className={`font-bold text-sm ${selectedChatUser === userId ? 'text-blue-900' : 'text-gray-800 dark:text-gray-200'}`}>{user?.name || 'Kullanıcı'}</span>
                         <span className="text-[10px] text-gray-400">
                            {lastMsg && new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                         </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                         {lastMsg ? (lastMsg.senderId === 'admin' ? 'Siz: ' : '') + lastMsg.content : 'Mesaj yok'}
                      </p>
                   </div>
                </button>
               );
            })}
            {conversationUserIds.length === 0 && (
                <div className="p-8 text-center text-gray-400 text-sm">
                    Henüz mesaj yok.
                </div>
            )}
          </div>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-[#f0f2f5]">
        
        {/* Chat Header */}
        <div className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between shadow-sm">
           <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${isAdmin ? 'bg-blue-600' : 'bg-purple-600'}`}>
                 {isAdmin 
                    ? (users?.find(u => u.id === selectedChatUser)?.name.charAt(0) || <User className="w-5 h-5" />)
                    : <Shield className="w-5 h-5" />
                 }
              </div>
              <div>
                 <h3 className="font-bold text-gray-800 dark:text-gray-200">
                    {isAdmin 
                      ? (users?.find(u => u.id === selectedChatUser)?.name || 'Kullanıcı Seçin') 
                      : (adminUser?.name || 'Yönetici Desteği')}
                 </h3>
                 <span className="flex items-center text-xs text-green-600 font-medium">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></span> Çevrimiçi
                 </span>
              </div>
           </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
           {activeChatPartnerId ? (
              activeMessages.map((msg) => {
                const isMe = msg.senderId === currentUserId;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[70%] rounded-2xl px-4 py-3 shadow-sm relative ${
                        isMe 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-100 dark:border-gray-700'
                     }`}>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                           <span>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                           {isMe && <CheckCheck className="w-3 h-3" />}
                        </div>
                     </div>
                  </div>
                );
              })
           ) : (
               <div className="h-full flex items-center justify-center text-gray-400">
                   <p>Lütfen bir sohbet seçin.</p>
               </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
           <div className="flex items-center gap-2">
              <textarea 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Bir mesaj yazın..." 
                className="flex-1 resize-none p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700 outline-none focus:bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all max-h-32"
                rows={1}
              />
              <button 
                onClick={handleSend}
                disabled={!newMessage.trim() || !activeChatPartnerId}
                className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
              >
                 <Send className="w-5 h-5" />
              </button>
           </div>
           <p className="text-center text-xs text-gray-400 mt-2">Enter tuşu ile gönderin</p>
        </div>

      </div>
    </div>
  );
};

export default MessagesView;
