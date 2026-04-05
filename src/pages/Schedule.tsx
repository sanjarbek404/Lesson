import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, X, Edit2, Clock, MapPin, User, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../lib/api';

interface Subject {
  id: string;
  name: string;
  teacher: string;
  room: string;
  color: string;
}

interface ScheduleItem {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject_id: string;
  subject_name: string;
  teacher: string;
  room: string;
  color: string;
}

const DAYS = [
  { id: 1, name: 'Dushanba' },
  { id: 2, name: 'Seshanba' },
  { id: 3, name: 'Chorshanba' },
  { id: 4, name: 'Payshanba' },
  { id: 5, name: 'Juma' },
  { id: 6, name: 'Shanba' },
];

const COLORS = ['blue', 'green', 'red', 'yellow', 'purple', 'pink', 'indigo', 'orange'];

export const Schedule = () => {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  
  // Form states
  const [selectedDay, setSelectedDay] = useState(1);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('08:45');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  // Subject Form
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectTeacher, setNewSubjectTeacher] = useState('');
  const [newSubjectRoom, setNewSubjectRoom] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('blue');

  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    const [schedData, subjData] = await Promise.all([
      api.schedule.list(user.id),
      api.subjects.list(user.id)
    ]);
    setSchedule(schedData as any[]);
    setSubjects(subjData as any[]);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setSelectedDay(1);
    setStartTime('08:00');
    setEndTime('08:45');
    setSelectedSubjectId('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setEditingItem(item);
    setSelectedDay(item.day_of_week);
    setStartTime(item.start_time);
    setEndTime(item.end_time);
    setSelectedSubjectId(item.subject_id);
    setIsModalOpen(true);
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedSubjectId) return;

    if (editingItem) {
      await api.schedule.update(user.id, editingItem.id, {
        subject_id: selectedSubjectId,
        day_of_week: selectedDay,
        start_time: startTime,
        end_time: endTime
      });
    } else {
      await api.schedule.create(user.id, {
        subject_id: selectedSubjectId,
        day_of_week: selectedDay,
        start_time: startTime,
        end_time: endTime
      });
    }
    
    setIsModalOpen(false);
    fetchData();
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newSubject = await api.subjects.create(user.id, {
      name: newSubjectName,
      teacher: newSubjectTeacher,
      room: newSubjectRoom,
      color: newSubjectColor
    });
    
    setSubjects([...subjects, newSubject as any]);
    setSelectedSubjectId(newSubject.id);
    setIsSubjectModalOpen(false);
    
    // Reset form
    setNewSubjectName('');
    setNewSubjectTeacher('');
    setNewSubjectRoom('');
  };

  const confirmDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!user || !deleteId) return;
    await api.schedule.delete(user.id, deleteId);
    setDeleteId(null);
    fetchData();
  };

  const handleReset = async () => {
    if (!user || !confirm('Diqqat! Barcha darslaringiz o\'chib ketadi va standart jadval tiklanadi. Davom etasizmi?')) return;
    
    try {
      await api.schedule.reset(user.id);
      fetchData();
    } catch (error) {
      console.error('Reset failed', error);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <span className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
              <Clock size={32} />
            </span>
            Dars Jadvali
          </h1>
          <p className="text-gray-500 mt-2 ml-1">Haftalik darslaringizni boshqaring va rejalashtiring</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-200 transition-all font-medium active:scale-95"
            title="Jadvalni tiklash"
          >
            <RotateCcw size={20} />
            <span className="hidden sm:inline">Tiklash</span>
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 font-semibold active:scale-95"
          >
            <Plus size={20} />
            Dars qo'shish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DAYS.map((day) => {
          const dayClasses = schedule.filter(s => s.day_of_week === day.id);
          dayClasses.sort((a, b) => a.start_time.localeCompare(b.start_time));

          return (
            <motion.div 
              key={day.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: day.id * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full hover:shadow-lg transition-all duration-300"
            >
              <div className="bg-gradient-to-r from-gray-50 to-white px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 text-lg">{day.name}</h3>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${dayClasses.length > 0 ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                  {dayClasses.length} soat
                </span>
              </div>
              
              <div className="p-4 space-y-3 flex-1 min-h-[200px]">
                {dayClasses.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 py-8 opacity-60">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                      <Clock size={24} />
                    </div>
                    <span className="text-sm font-medium">Darslar yo'q</span>
                  </div>
                ) : (
                  dayClasses.map((item) => (
                    <div key={item.id} className="group relative bg-white border border-gray-100 rounded-xl p-3 hover:border-indigo-300 hover:shadow-md transition-all duration-200">
                      <div className="flex items-start gap-3">
                        <div className={`w-1.5 self-stretch rounded-full bg-${item.color}-500 shadow-sm`} />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-gray-900 truncate text-[15px]">{item.subject_name}</h4>
                          <div className="flex flex-wrap gap-y-1 gap-x-3 mt-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                              <Clock size={12} className="text-indigo-500" />
                              {item.start_time} - {item.end_time}
                            </div>
                            {item.room && (
                              <div className="flex items-center gap-1 text-xs text-gray-500 font-medium">
                                <MapPin size={12} />
                                {item.room}
                              </div>
                            )}
                          </div>
                          {item.teacher && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2 pt-2 border-t border-gray-50">
                              <User size={12} />
                              {item.teacher}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow-sm border border-gray-100">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                          title="Tahrirlash"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => confirmDelete(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="O'chirish"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Darsni o'chirish</h3>
              <p className="text-gray-500 mb-6">Haqiqatan ham ushbu darsni jadvaldan o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                >
                  O'chirish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Class Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-lg text-gray-900">
                  {editingItem ? 'Darsni tahrirlash' : 'Yangi dars qo\'shish'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleSaveSchedule} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Fan</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedSubjectId}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                      required
                    >
                      <option value="">Fanni tanlang</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsSubjectModalOpen(true)}
                      className="shrink-0 w-11 flex items-center justify-center bg-indigo-50 hover:bg-indigo-100 rounded-xl text-indigo-600 transition-colors border border-indigo-100"
                      title="Yangi fan qo'shish"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Kun</label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(Number(e.target.value))}
                    className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  >
                    {DAYS.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Boshlanish</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Tugash</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                  >
                    {editingItem ? 'Saqlash' : 'Qo\'shish'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Subject Modal */}
      <AnimatePresence>
        {isSubjectModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-lg text-gray-900">Yangi fan yaratish</h3>
                <button onClick={() => setIsSubjectModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleAddSubject} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Fan nomi</label>
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Matematika"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">O'qituvchi (ixtiyoriy)</label>
                  <input
                    type="text"
                    value={newSubjectTeacher}
                    onChange={(e) => setNewSubjectTeacher(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Azizov A."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Xona (ixtiyoriy)</label>
                  <input
                    type="text"
                    value={newSubjectRoom}
                    onChange={(e) => setNewSubjectRoom(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="204"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Rang</label>
                  <div className="flex gap-3 flex-wrap">
                    {COLORS.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewSubjectColor(c)}
                        className={`w-8 h-8 rounded-full bg-${c}-500 ring-2 ring-offset-2 transition-all ${newSubjectColor === c ? 'ring-gray-400 scale-110' : 'ring-transparent hover:scale-105'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                  >
                    Yaratish
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
