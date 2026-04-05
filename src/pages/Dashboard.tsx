import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, CheckCircle, Clock, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../lib/api';

interface ScheduleItem {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject_name: string;
  teacher: string;
  room: string;
  color: string;
}

interface HomeworkItem {
  id: string;
  title: string;
  due_date: string;
  subject_name: string;
  subject_color: string;
  is_completed: boolean;
}

export const Dashboard = () => {
  const { user } = useAuth();
  const [todayClasses, setTodayClasses] = useState<ScheduleItem[]>([]);
  const [upcomingHomework, setUpcomingHomework] = useState<HomeworkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      try {
        const [scheduleData, homeworkData] = await Promise.all([
          api.schedule.list(user.id),
          api.homework.list(user.id)
        ]);

        // Filter for today (1 = Monday, 7 = Sunday)
        const today = new Date().getDay() || 7; 
        const todaySchedule = (scheduleData as any[]).filter(item => item.day_of_week === today);
        
        // Sort by time
        todaySchedule.sort((a, b) => a.start_time.localeCompare(b.start_time));
        setTodayClasses(todaySchedule);

        // Filter upcoming incomplete homework
        const upcoming = (homeworkData as any[])
          .filter(h => !h.is_completed)
          .slice(0, 3);
        setUpcomingHomework(upcoming);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  const todayName = days[new Date().getDay()];
  const todayDate = new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' });

  if (loading) return <div className="p-8 text-center">Yuklanmoqda...</div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Salom, {user?.full_name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Bugun {todayName}, {todayDate}. Kuningiz xayrli o'tsin!</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Calendar className="text-indigo-600" size={20} />
              Bugungi darslar
            </h2>
            <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              {todayClasses.length} ta dars
            </span>
          </div>

          {todayClasses.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-300">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                <Calendar size={32} />
              </div>
              <p className="text-gray-500 font-medium">Bugun darslar yo'q! 🎉</p>
              <p className="text-sm text-gray-400">Dam olish kunidan zavqlaning.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayClasses.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg bg-${item.color}-500 shadow-sm shadow-${item.color}-200`}>
                    {item.subject_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.subject_name}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <span className="flex items-center gap-1"><Clock size={14} /> {item.start_time} - {item.end_time}</span>
                      {item.room && <span>• Xona: {item.room}</span>}
                    </p>
                  </div>
                  {item.teacher && (
                    <div className="hidden sm:block text-right">
                      <p className="text-xs text-gray-400 uppercase tracking-wider">O'qituvchi</p>
                      <p className="text-sm font-medium text-gray-700">{item.teacher}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Homework */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <BookOpen className="text-orange-500" size={20} />
              Vazifalar
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            {upcomingHomework.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2 opacity-50" />
                <p className="text-gray-500">Barcha vazifalar bajarilgan!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingHomework.map((hw) => (
                  <div key={hw.id} className="pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded bg-${hw.subject_color}-100 text-${hw.subject_color}-700`}>
                        {hw.subject_name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(hw.due_date).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-800 text-sm mb-1">{hw.title}</h4>
                  </div>
                ))}
              </div>
            )}
            <button className="w-full mt-4 py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition-colors">
              Barchasini ko'rish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
