import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, CheckCircle, Circle, Calendar as CalendarIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../lib/api';

interface HomeworkItem {
  id: string;
  title: string;
  description: string;
  due_date: string;
  is_completed: boolean;
  subject_name: string;
  subject_color: string;
}

interface Subject {
  id: string;
  name: string;
}

export const Homework = () => {
  const { user } = useAuth();
  const [homework, setHomework] = useState<HomeworkItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [subjectId, setSubjectId] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    const [hwData, subjData] = await Promise.all([
      api.homework.list(user.id),
      api.subjects.list(user.id)
    ]);
    setHomework(hwData as any[]);
    setSubjects(subjData as any[]);
  };

  const handleAddHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !subjectId) return;

    await api.homework.create(user.id, {
      subject_id: subjectId,
      title,
      description,
      due_date: dueDate
    });
    
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
    setDueDate('');
    setSubjectId('');
    fetchData();
  };

  const toggleComplete = async (id: string) => {
    if (!user) return;
    
    // Optimistic update
    setHomework(homework.map(h => 
      h.id === id ? { ...h, is_completed: !h.is_completed } : h
    ));

    await api.homework.toggle(user.id, id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Vazifalar</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
        >
          <Plus size={20} />
          Vazifa qo'shish
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {homework.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Vazifalar yo'q</h3>
            <p className="text-gray-500">Hozircha hech qanday uy vazifasi yo'q. Mazza qilib dam oling!</p>
          </div>
        ) : (
          homework.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white p-4 rounded-xl border transition-all ${
                item.is_completed 
                  ? 'border-gray-100 opacity-60 bg-gray-50' 
                  : 'border-gray-200 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleComplete(item.id)}
                  className={`mt-1 shrink-0 transition-colors ${
                    item.is_completed ? 'text-green-500' : 'text-gray-300 hover:text-indigo-500'
                  }`}
                >
                  {item.is_completed ? <CheckCircle size={24} /> : <Circle size={24} />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded bg-${item.subject_color}-100 text-${item.subject_color}-700`}>
                      {item.subject_name}
                    </span>
                    {item.due_date && (
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <CalendarIcon size={12} />
                        {new Date(item.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  
                  <h3 className={`font-semibold text-gray-900 ${item.is_completed ? 'line-through text-gray-500' : ''}`}>
                    {item.title}
                  </h3>
                  
                  {item.description && (
                    <p className={`text-sm mt-1 ${item.is_completed ? 'text-gray-400' : 'text-gray-600'}`}>
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Homework Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-lg">Yangi vazifa</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleAddHomework} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fan</label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    required
                  >
                    <option value="">Fanni tanlang</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sarlavha</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    placeholder="Misol: 45-mashq"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tavsif (ixtiyoriy)</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="Qo'shimcha ma'lumot..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Muddat</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors mt-4"
                >
                  Saqlash
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
