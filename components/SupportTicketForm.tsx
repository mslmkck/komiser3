import React, { useState } from 'react';
import { Send, MessageSquare, Clock, CheckCircle2, AlertCircle, HelpCircle, FileText, Trash2 } from 'lucide-react';
import { Message } from '../src/types';
import Button from './common/Button';
import Card from './common/Card';
import { useToast } from './common/Toast';

interface SupportTicketFormProps {
    onSendMessage: (receiverId: string, content: string, subject: string) => Promise<void>;
    onDeleteMessage?: (messageId: string) => Promise<void>;
    messages: Message[];
    userId: string;
}

const SUBJECT_OPTIONS = [
    { value: 'Teknik Destek', label: 'Teknik Sorun / Hata Bildirimi' },
    { value: 'İçerik/Soru', label: 'Soru veya İçerik Hatası' },
    { value: 'Öneri', label: 'Öneri ve İstek' },
    { value: 'Üyelik', label: 'Üyelik ve Hesap İşlemleri' },
    { value: 'Diğer', label: 'Diğer Konular' }
];

const SupportTicketForm: React.FC<SupportTicketFormProps> = ({ onSendMessage, onDeleteMessage, messages, userId }) => {
    const { showToast } = useToast();
    const [subject, setSubject] = useState(SUBJECT_OPTIONS[0].value);
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) {
            showToast({ type: 'warning', title: 'Uyarı', message: 'Lütfen mesajınızı yazın.' });
            return;
        }

        setIsSubmitting(true);
        try {
            await onSendMessage('admin', message, subject);
            showToast({ type: 'success', title: 'Başarılı', message: 'Destek talebiniz iletildi. En kısa sürede dönüş yapılacaktır.' });
            setMessage('');
            setSubject(SUBJECT_OPTIONS[0].value);
        } catch (error) {
            showToast({ type: 'error', title: 'Hata', message: 'Mesaj gönderilemedi.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (msgId: string) => {
        if (!onDeleteMessage) return;
        if (confirm('Bu talebi silmek istediğinize emin misiniz?')) {
            try {
                await onDeleteMessage(msgId);
                showToast({ type: 'success', title: 'Silindi', message: 'Talep geçmişten silindi.' });
            } catch (error) {
                showToast({ type: 'error', title: 'Hata', message: 'Silinemedi.' });
            }
        }
    };

    // Kullanıcının gönderdiği veya kullanıcıya gelen mesajları filtrele
    const myTickets = messages
        .filter(m => m.senderId === userId || m.receiverId === userId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-10">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <HelpCircle className="w-8 h-8 text-blue-600" />
                        Yardım Merkezi
                    </h2>
                    <p className="text-gray-500 mt-1">Sorunlarınızı veya önerilerinizi bize iletin, size yardımcı olalım.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Sol Taraf: Form */}
                <div className="lg:col-span-2">
                    <Card variant="elevated" className="p-6">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-6 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-blue-500" />
                            Yeni Talep Oluştur
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Konu Başlığı
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {SUBJECT_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setSubject(option.value)}
                                            className={`p-3 rounded-xl border text-left text-sm transition-all ${subject === option.value
                                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500'
                                                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
                                                }`}
                                        >
                                            <span className="font-bold block">{option.value}</span>
                                            <span className="text-xs opacity-80">{option.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Mesajınız
                                </label>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    rows={6}
                                    className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                                    placeholder="Lütfen sorununuzu veya önerinizi detaylı bir şekilde açıklayın..."
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    loading={isSubmitting}
                                    icon={<Send className="w-4 h-4" />}
                                    type="submit"
                                >
                                    Talebi Gönder
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>

                {/* Sağ Taraf: Geçmiş Talepler */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm h-full flex flex-col">
                        <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 rounded-t-2xl">
                            <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-purple-500" />
                                Talep Geçmişi
                            </h3>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[600px] custom-scrollbar">
                            {myTickets.length === 0 ? (
                                <div className="text-center py-10 text-gray-400">
                                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p className="text-sm">Henüz bir talebiniz bulunmuyor.</p>
                                </div>
                            ) : (
                                myTickets.map((ticket) => {
                                    const isIncoming = ticket.receiverId === userId;
                                    return (
                                        <div key={ticket.id} className={`p-4 rounded-xl border transition-shadow group relative ${isIncoming
                                                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800'
                                                : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-700'
                                            }`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <span className={`text-xs font-bold px-2 py-1 rounded ${isIncoming
                                                        ? 'bg-blue-200 text-blue-800 dark:bg-blue-800 dark:text-blue-200'
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                                    }`}>
                                                    {isIncoming ? 'Destek Ekibi' : (ticket.subject || 'Genel')}
                                                </span>
                                                <span className="text-[10px] text-gray-400">
                                                    {new Date(ticket.timestamp).toLocaleDateString('tr-TR')}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-3">
                                                {ticket.message || ticket.content}
                                            </p>
                                            <div className="flex items-center justify-between pt-3 border-t border-gray-50 dark:border-gray-800">
                                                <div className="flex items-center gap-1.5">
                                                    {isIncoming ? (
                                                        <>
                                                            <CheckCircle2 className="w-4 h-4 text-blue-500" />
                                                            <span className="text-xs font-bold text-blue-600">Yanıtlandı</span>
                                                        </>
                                                    ) : (
                                                        ticket.isRead ? (
                                                            <>
                                                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                                <span className="text-xs font-bold text-green-600">İncelendi</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Clock className="w-4 h-4 text-orange-500" />
                                                                <span className="text-xs font-bold text-orange-600">Bekliyor</span>
                                                            </>
                                                        )
                                                    )}
                                                </div>
                                            </div>

                                            {/* Silme Butonu */}
                                            {onDeleteMessage && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDelete(ticket.id.toString()); }}
                                                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-800 text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                                                    title="Talebi Sil"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SupportTicketForm;
