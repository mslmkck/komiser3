
import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, MapPin, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarEvent, EventType, UserRole } from '../types';

interface CalendarViewProps {
  events: CalendarEvent[];
  userRole: UserRole;
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: number) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ events, userRole, onAddEvent, onDeleteEvent }) => {
  const isAdmin = userRole === 'admin';
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    date: '',
    time: '',
    type: EventType.OTHER,
    description: ''
  });
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSave = () => {
    if (!newEvent.title || !newEvent.date) {
      alert('Lütfen başlık ve tarih giriniz.');
      return;
    }
    
    onAddEvent({
      id: Date.now(),
      title: newEvent.title,
      date: newEvent.date,
      time: newEvent.time || '09:00',
      type: newEvent.type || EventType.OTHER,
      description: newEvent.description || ''
    });
    
    setNewEvent({ title: '', date: '', time: '', type: EventType.OTHER, description: '' });
    setShowAddForm(false);
  };

  const getEventTypeColor = (type: EventType) => {
    switch (type) {
      case EventType.EXAM: return 'bg-red-100 text-red-700 border-red-200';
      case EventType.LESSON: return 'bg-blue-100 text-blue-700 border-blue-200';
      case EventType.DEADLINE: return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  // Sort events by date
  const sortedEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Events List */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Akademik Takvim</h2>
            <p className="text-gray-500 mt-1">Yaklaşan sınavlar ve önemli tarihler.</p>
          </div>
          {isAdmin && (
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Etkinlik Ekle
            </button>
          )}
        </div>

        {showAddForm && isAdmin && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-purple-200 shadow-sm animate-fadeIn">
             <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4">Yeni Etkinlik Oluştur</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input 
                  type="text" 
                  placeholder="Etkinlik Başlığı" 
                  className="p-2 border rounded-lg"
                  value={newEvent.title}
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                />
                <select 
                  className="p-2 border rounded-lg"
                  value={newEvent.type}
                  onChange={e => setNewEvent({...newEvent, type: e.target.value as EventType})}
                >
                   <option value={EventType.EXAM}>Sınav</option>
                   <option value={EventType.LESSON}>Ders</option>
                   <option value={EventType.DEADLINE}>Son Başvuru</option>
                   <option value={EventType.OTHER}>Diğer</option>
                </select>
                <input 
                  type="date" 
                  className="p-2 border rounded-lg"
                  value={newEvent.date}
                  onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                />
                <input 
                  type="time" 
                  className="p-2 border rounded-lg"
                  value={newEvent.time}
                  onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                />
             </div>
             <textarea 
                placeholder="Açıklama..." 
                className="w-full p-2 border rounded-lg mb-4"
                rows={2}
                value={newEvent.description}
                onChange={e => setNewEvent({...newEvent, description: e.target.value})}
             />
             <div className="flex justify-end gap-2">
                <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">İptal</button>
                <button onClick={handleSave} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Kaydet</button>
             </div>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
           {sortedEvents.length === 0 ? (
             <div className="p-10 text-center text-gray-400">
               <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
               <p>Görüntülenecek etkinlik yok.</p>
             </div>
           ) : (
             <div className="divide-y divide-gray-100">
               {sortedEvents.map((event) => (
                 <div key={event.id} className="p-5 hover:bg-gray-50 dark:bg-gray-700 transition-colors flex items-start justify-between group">
                    <div className="flex gap-4">
                       <div className="flex flex-col items-center justify-center w-14 h-14 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 shrink-0">
                          <span className="text-xs font-bold uppercase">{new Date(event.date).toLocaleString('tr-TR', { month: 'short' })}</span>
                          <span className="text-xl font-bold">{new Date(event.date).getDate()}</span>
                       </div>
                       <div>
                          <h4 className="font-bold text-gray-800 dark:text-gray-200 text-lg mb-1">{event.title}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-500">
                             <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> {event.time}</span>
                             {event.description && <span className="hidden md:inline-flex items-center text-gray-400">• {event.description}</span>}
                          </div>
                          <div className="mt-2">
                             <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getEventTypeColor(event.type)}`}>
                                {event.type === EventType.EXAM ? 'Sınav' : event.type === EventType.LESSON ? 'Ders' : 'Etkinlik'}
                             </span>
                          </div>
                       </div>
                    </div>
                    {isAdmin && (
                      <button 
                        onClick={() => onDeleteEvent(event.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>

      {/* Mini Calendar Widget */}
      <div className="space-y-6">
         <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-6">
               <h3 className="font-bold text-gray-800 dark:text-gray-200">Ağustos 2024</h3>
               <div className="flex gap-2">
                  <button className="p-1 hover:bg-gray-100 rounded"><ChevronLeft className="w-4 h-4" /></button>
                  <button className="p-1 hover:bg-gray-100 rounded"><ChevronRight className="w-4 h-4" /></button>
               </div>
            </div>
            {/* Simplified Grid for Visual */}
            <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2">
               {['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(d => <span key={d} className="text-gray-400 text-xs font-bold">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
               {Array.from({length: 31}).map((_, i) => (
                  <div key={i} className={`p-2 rounded-lg hover:bg-gray-50 dark:bg-gray-700 cursor-pointer ${i === 14 ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}>
                     {i + 1}
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

export default CalendarView;

