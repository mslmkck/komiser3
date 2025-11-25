import React, { useState, useMemo } from 'react';
import { Search, Filter, Mail, CheckCircle2, Clock, User, Reply, Send, MessageSquare, Trash2 } from 'lucide-react';
import { Message, UserProfile } from '../src/types';
import Button from './common/Button';
import Card from './common/Card';
import { useToast } from './common/Toast';

interface AdminSupportTicketsProps {
    messages: Message[];
    users: UserProfile[];
    currentUserId: string;
    onSendMessage: (receiverId: string, content: string, subject: string) => Promise<void>;
    onDeleteMessage?: (messageId: string) => Promise<void>;
    onMarkAsRead?: (messageId: string) => Promise<void>;
}

const AdminSupportTickets: React.FC<AdminSupportTicketsProps> = ({
    messages,
    users,
    currentUserId,
    onSendMessage,
    onDeleteMessage,
    onMarkAsRead
}) => {
    const { showToast } = useToast();
    const [selectedTicket, setSelectedTicket] = useState<Message | null>(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [filter, setFilter] = useState<'all' | 'unread'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [isSending, setIsSending] = useState(false);

    // Ticket seçildiğinde okundu olarak işaretle
    const handleSelectTicket = async (ticket: Message) => {
        setSelectedTicket(ticket);
        if (!ticket.isRead && onMarkAsRead) {
            await onMarkAsRead(ticket.id.toString());
        }
    };

    // 1. Gelen Kutusu Listesi
    const filteredTickets = useMemo(() => {
        return messages
            .filter(m => m.receiverId === currentUserId) // Sadece bana gelenler
            .filter(m => {
                if (filter === 'unread') return !m.isRead;
                return true;
            })
            .filter(m => {
                const sender = users.find(u => u.id === m.senderId);
                const searchContent = (m.content + (m.subject || '') + (sender?.name || '')).toLowerCase();
                return searchContent.includes(searchTerm.toLowerCase());
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [messages, currentUserId, filter, searchTerm, users]);

    // 2. Konuşma Geçmişi
    const conversationMessages = useMemo(() => {
        if (!selectedTicket) return [];

        const studentId = selectedTicket.senderId;

        return messages
            .filter(m =>
                (m.senderId === studentId && m.receiverId === currentUserId) || // Öğrenciden Admine
                (m.senderId === currentUserId && m.receiverId === studentId)    // Adminden Öğrenciye
            )
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()); // Eskiden yeniye
    }, [messages, selectedTicket, currentUserId]);

    const handleReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTicket || !replyMessage.trim()) return;

        setIsSending(true);
        try {
            const replySubject = selectedTicket.subject?.startsWith('Re:')
                ? selectedTicket.subject
                : `Re: ${selectedTicket.subject || 'Destek'}`;

            await onSendMessage(selectedTicket.senderId, replyMessage, replySubject);

            showToast({ type: 'success', title: 'Başarılı', message: 'Yanıt gönderildi.' });
            setReplyMessage('');
        } catch (error) {
            showToast({ type: 'error', title: 'Hata', message: 'Yanıt gönderilemedi.' });
        } finally {
            setIsSending(false);
        }
    };

    const handleDelete = async (msgId: string) => {
        if (!onDeleteMessage) return;
        if (confirm('Bu mesajı silmek istediğinize emin misiniz?')) {
            await onDeleteMessage(msgId);
            if (selectedTicket?.id === msgId) {
                setSelectedTicket(null);
            }
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)] animate-fadeIn">

            {/* Sol Panel: Mesaj Listesi */}
            <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                    <h2 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                        Gelen Talepler
                    </h2>

                    {/* Filtreler */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setFilter('all')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === 'all'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                    : 'bg-white border border-gray-200 text-gray-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300'
                                }`}
                        >
                            Tümü
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${filter === 'unread'
                                    ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                                    : 'bg-white border border-gray-200 text-gray-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300'
                                }`}
                        >
                            Okunmamış
                        </button>
                    </div>

                    {/* Arama */}
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Kullanıcı veya konu ara..."
                            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {filteredTickets.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 flex flex-col items-center justify-center h-full">
                            <Mail className="w-12 h-12 mb-3 opacity-20" />
                            <p className="text-sm">Mesaj bulunamadı.</p>
                        </div>
                    ) : (
                        filteredTickets.map((ticket) => {
                            const sender = users.find(u => u.id === ticket.senderId);
                            return (
                                <div
                                    key={ticket.id}
                                    onClick={() => handleSelectTicket(ticket)}
                                    className={`p-4 border-b border-gray-50 dark:border-gray-800 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-700/50 ${selectedTicket?.id === ticket.id ? 'bg-blue-50 dark:bg-blue-900/10 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'
                                        } ${!ticket.isRead ? 'bg-orange-50/30 dark:bg-orange-900/5' : ''}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${!ticket.isRead
                                                ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                            }`}>
                                            {ticket.subject || 'Genel'}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            {new Date(ticket.timestamp).toLocaleDateString('tr-TR')}
                                        </span>
                                    </div>
                                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-0.5 truncate flex items-center gap-1">
                                        {sender?.name || 'Kullanıcı'}
                                        {!ticket.isRead && <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />}
                                    </h3>
                                    <p className={`text-xs line-clamp-2 ${!ticket.isRead ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-500'}`}>
                                        {ticket.content}
                                    </p>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Sağ Panel: Detay ve Cevaplama */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden shadow-sm">
                {selectedTicket ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                                    {users.find(u => u.id === selectedTicket.senderId)?.name?.charAt(0) || 'U'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-gray-100">
                                        {users.find(u => u.id === selectedTicket.senderId)?.name || 'Bilinmeyen Kullanıcı'}
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        {users.find(u => u.id === selectedTicket.senderId)?.email}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs font-bold text-gray-700 dark:text-gray-300 shadow-sm">
                                    {selectedTicket.subject || 'Genel'}
                                </span>
                            </div>
                        </div>

                        {/* Mesaj İçeriği (Konuşma Geçmişi) */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-900/30">
                            {conversationMessages.length === 0 ? (
                                <div className="text-center text-gray-400 py-10">Mesaj geçmişi yükleniyor...</div>
                            ) : (
                                conversationMessages.map((msg) => {
                                    const isMe = msg.senderId === currentUserId; // Admin ben miyim?
                                    return (
                                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[85%] relative group`}>
                                                <div className={`p-4 rounded-2xl shadow-sm ${isMe
                                                        ? 'bg-blue-600 text-white rounded-br-none'
                                                        : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-bl-none'
                                                    }`}>
                                                    {!isMe && (
                                                        <p className="text-[10px] font-bold text-gray-400 mb-1 uppercase tracking-wider">
                                                            {users.find(u => u.id === msg.senderId)?.name}
                                                        </p>
                                                    )}
                                                    <p className={`text-sm whitespace-pre-wrap leading-relaxed ${isMe ? 'text-blue-50' : 'text-gray-700 dark:text-gray-300'}`}>
                                                        {msg.content}
                                                    </p>
                                                </div>

                                                <div className={`flex items-center gap-2 mt-1 text-[10px] ${isMe ? 'justify-end text-gray-400' : 'justify-start text-gray-400'}`}>
                                                    <span>{new Date(msg.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                                                    {isMe && (
                                                        msg.isRead
                                                            ? <span className="flex items-center gap-0.5 text-green-500"><CheckCircle2 className="w-3 h-3" /> Okundu</span>
                                                            : <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> İletildi</span>
                                                    )}
                                                </div>

                                                {/* Silme Butonu */}
                                                {onDeleteMessage && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDelete(msg.id.toString()); }}
                                                        className={`absolute top-2 ${isMe ? '-left-10' : '-right-10'} p-2 rounded-full bg-white dark:bg-gray-800 text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 hover:scale-110`}
                                                        title="Mesajı Sil"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Cevap Yazma Alanı */}
                        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                            <form onSubmit={handleReply} className="flex gap-4 items-end">
                                <div className="flex-1">
                                    <textarea
                                        value={replyMessage}
                                        onChange={(e) => setReplyMessage(e.target.value)}
                                        placeholder="Yanıtınızı yazın..."
                                        rows={3}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all"
                                    />
                                </div>
                                <Button
                                    variant="primary"
                                    size="lg"
                                    loading={isSending}
                                    icon={<Send className="w-4 h-4" />}
                                    type="submit"
                                    className="mb-1 h-12 px-6"
                                >
                                    Gönder
                                </Button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 bg-gray-50/30 dark:bg-gray-900/30">
                        <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-sm">
                            <MessageSquare className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Bir Talep Seçin</h3>
                        <p className="text-sm max-w-xs text-center text-gray-500">
                            Detayları görmek ve yanıtlamak için sol taraftaki listeden bir mesaja tıklayın.
                        </p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default AdminSupportTickets;
