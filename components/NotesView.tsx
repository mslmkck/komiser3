
import React, { useState } from 'react';
import { Plus, Trash2, Save, X, Search, PenLine, Calendar } from 'lucide-react';
import { Note } from '../types';

interface NotesViewProps {
  notes: Note[];
  onAddNote: (note: Note) => void;
  onDeleteNote: (id: number) => void;
  onUpdateNote: (note: Note) => void;
}

const NotesView: React.FC<NotesViewProps> = ({ notes, onAddNote, onDeleteNote, onUpdateNote }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({});

  const colors = [
    'bg-yellow-100 border-yellow-200 text-yellow-900',
    'bg-blue-100 border-blue-200 text-blue-900',
    'bg-green-100 border-green-200 text-green-900',
    'bg-pink-100 border-pink-200 text-pink-900',
    'bg-purple-100 border-purple-200 text-purple-900',
  ];

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = () => {
    if (!currentNote.title || !currentNote.content) return;

    if (currentNote.id) {
      onUpdateNote(currentNote as Note);
    } else {
      onAddNote({
        id: Date.now(),
        title: currentNote.title,
        content: currentNote.content,
        date: new Date().toISOString(),
        color: currentNote.color || colors[0]
      });
    }
    setIsEditing(false);
    setCurrentNote({});
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-8 md:pb-0">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Not Defterim</h2>
            <p className="text-gray-500 mt-1">Ders notlarınızı ve önemli bilgileri buraya kaydedin.</p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Notlarda ara..." 
                className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-blue-500 w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => { setCurrentNote({ color: colors[0] }); setIsEditing(true); }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center font-medium text-sm"
            >
              <Plus className="w-4 h-4 mr-2" /> Yeni Not
            </button>
          </div>
       </div>

       {isEditing && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fadeIn">
               <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700">
                  <h3 className="font-bold text-gray-800 dark:text-gray-200">{currentNote.id ? 'Notu Düzenle' : 'Yeni Not Oluştur'}</h3>
                  <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-gray-200 rounded-full"><X className="w-5 h-5 text-gray-500" /></button>
               </div>
               <div className="p-6 space-y-4">
                  <input 
                    type="text" 
                    placeholder="Not Başlığı" 
                    className="w-full text-lg font-bold placeholder-gray-400 border-none outline-none"
                    value={currentNote.title || ''}
                    onChange={(e) => setCurrentNote({...currentNote, title: e.target.value})}
                  />
                  <textarea 
                    placeholder="Notunuzu buraya yazın..." 
                    className="w-full h-40 resize-none border-none outline-none text-gray-600 dark:text-gray-400 leading-relaxed"
                    value={currentNote.content || ''}
                    onChange={(e) => setCurrentNote({...currentNote, content: e.target.value})}
                  />
                  
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Renk Seç</label>
                    <div className="flex gap-2">
                       {colors.map((color, idx) => (
                          <button 
                            key={idx}
                            onClick={() => setCurrentNote({...currentNote, color})}
                            className={`w-8 h-8 rounded-full border-2 ${color.split(' ')[0]} ${currentNote.color === color ? 'border-gray-400 scale-110' : 'border-transparent'}`}
                          />
                       ))}
                    </div>
                  </div>
               </div>
               <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex justify-end bg-gray-50 dark:bg-gray-700">
                  <button 
                    onClick={handleSave}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" /> Kaydet
                  </button>
               </div>
            </div>
         </div>
       )}

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredNotes.map((note) => (
            <div key={note.id} className={`p-6 rounded-2xl border shadow-sm transition-all hover:-translate-y-1 hover:shadow-md flex flex-col h-64 ${note.color} relative group`}>
               <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg leading-tight line-clamp-2">{note.title}</h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button 
                       onClick={() => { setCurrentNote(note); setIsEditing(true); }}
                       className="p-1.5 bg-white dark:bg-gray-800/50 hover:bg-white dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400"
                     >
                       <PenLine className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => onDeleteNote(note.id)}
                       className="p-1.5 bg-white dark:bg-gray-800/50 hover:bg-white dark:bg-gray-800 rounded-lg text-red-500"
                     >
                       <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
               </div>
               <div className="flex-1 overflow-hidden">
                 <p className="text-sm opacity-90 whitespace-pre-wrap line-clamp-6">{note.content}</p>
               </div>
               <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between text-xs opacity-70 font-medium">
                  <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {new Date(note.date).toLocaleDateString('tr-TR')}</span>
               </div>
            </div>
          ))}
          
          {/* Empty State for Adding */}
          <button 
            onClick={() => { setCurrentNote({ color: colors[0] }); setIsEditing(true); }}
            className="h-64 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all"
          >
             <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3 group-hover:bg-blue-100">
                <Plus className="w-6 h-6" />
             </div>
             <span className="font-bold">Yeni Not Ekle</span>
          </button>
       </div>
    </div>
  );
};

export default NotesView;

