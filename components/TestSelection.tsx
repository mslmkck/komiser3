
import React from 'react';
import { Play, BookOpen, Gavel, Flag, Globe, Scale, Users, FileText } from 'lucide-react';
import { Subject } from '../types';

interface TestSelectionProps {
  subjects: Subject[];
  onSelectSubject: (subject: Subject) => void;
}

const TestSelection: React.FC<TestSelectionProps> = ({ subjects, onSelectSubject }) => {
  // Icon mapping helper
  const getIcon = (iconName: string) => {
    switch(iconName) {
      case 'scale': return Scale;
      case 'building': return Gavel; // Using Gavel as placeholder for Building/Idare
      case 'flag': return Flag;
      case 'globe': return Globe;
      case 'gavel': return Gavel;
      case 'scroll': return FileText;
      case 'users': return Users;
      case 'book': return BookOpen;
      default: return BookOpen;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Test Seçimi</h2>
        <p className="text-gray-500 mt-1">Çözmek istediğiniz dersin testini seçerek başlayın.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {subjects.map((subject) => {
          const Icon = getIcon(subject.icon);
          const questionCount = subject.questions?.length || 0;
          
          return (
            <div key={subject.id} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all duration-300 group">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-colors group-hover:text-white`} style={{ backgroundColor: `${subject.color}20`, color: subject.color }}>
                 <Icon className="w-8 h-8" />
              </div>
              
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg mb-1">{subject.title}</h3>
              <p className="text-sm text-gray-500 mb-6">{questionCount} Soru Mevcut</p>
              
              <button 
                onClick={() => onSelectSubject(subject)}
                disabled={questionCount === 0}
                className={`w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  questionCount > 0 
                    ? 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-blue-600 hover:text-white' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {questionCount > 0 ? 'Test Çöz' : 'Soru Yok'}
                {questionCount > 0 && <Play className="w-4 h-4 fill-current" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestSelection;

