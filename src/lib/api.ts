import { nanoid } from 'nanoid';

// Types
export interface User {
  id: string;
  username: string;
  password?: string; // stored but not returned in session
  full_name: string;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  teacher: string;
  room: string;
  color: string;
}

export interface ScheduleItem {
  id: string;
  user_id: string;
  subject_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

export interface HomeworkItem {
  id: string;
  user_id: string;
  subject_id: string;
  title: string;
  description: string;
  due_date: string;
  is_completed: boolean;
  created_at: string;
}

// Storage Keys
const KEYS = {
  USERS: 'smart_jadval_users',
  SUBJECTS: 'smart_jadval_subjects',
  SCHEDULE: 'smart_jadval_schedule',
  HOMEWORK: 'smart_jadval_homework',
  SESSION: 'smart_jadval_session'
};

// Helper to get data
const get = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Helper to set data
const set = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- Defaults Logic ---
const populateDefaults = (userId: string) => {
  const defaultSubjects = [
    { name: 'Matematika', color: 'blue', teacher: 'Azizov A.', room: '101' },
    { name: 'Ona tili', color: 'green', teacher: 'Karimova N.', room: '102' },
    { name: 'Tarix', color: 'red', teacher: 'Sobirov M.', room: '103' },
    { name: 'Ingliz tili', color: 'purple', teacher: 'Smith J.', room: '104' },
    { name: 'Fizika', color: 'indigo', teacher: 'Aliyev B.', room: '201' },
    { name: 'Jismoniy tarbiya', color: 'orange', teacher: 'Valiyev S.', room: 'Gym' },
    { name: 'Informatika', color: 'pink', teacher: 'Tursunov K.', room: '205' },
    { name: 'Biologiya', color: 'green', teacher: 'Nazarova D.', room: '206' },
    { name: 'Tarbiya', color: 'yellow', teacher: 'Umarova G.', room: '105' }
  ];

  const subjects = get<Subject>(KEYS.SUBJECTS);
  const newSubjects: Subject[] = [];
  const subjectMap = new Map<string, string>();

  defaultSubjects.forEach(sub => {
    const id = nanoid();
    const newSub = { ...sub, id, user_id: userId };
    newSubjects.push(newSub);
    subjectMap.set(sub.name, id);
  });

  set(KEYS.SUBJECTS, [...subjects, ...newSubjects]);

  const defaultSchedule = [
    // Dushanba
    { day: 1, start: '08:00', end: '08:45', subject: 'Matematika' },
    { day: 1, start: '08:50', end: '09:35', subject: 'Ona tili' },
    { day: 1, start: '09:40', end: '10:25', subject: 'Tarix' },
    { day: 1, start: '10:30', end: '11:15', subject: 'Ingliz tili' },
    { day: 1, start: '11:20', end: '12:05', subject: 'Jismoniy tarbiya' },
    // Seshanba
    { day: 2, start: '08:00', end: '08:45', subject: 'Ingliz tili' },
    { day: 2, start: '08:50', end: '09:35', subject: 'Fizika' },
    { day: 2, start: '09:40', end: '10:25', subject: 'Jismoniy tarbiya' },
    { day: 2, start: '10:30', end: '11:15', subject: 'Matematika' },
    { day: 2, start: '11:20', end: '12:05', subject: 'Informatika' },
    // Chorshanba
    { day: 3, start: '08:00', end: '08:45', subject: 'Matematika' },
    { day: 3, start: '08:50', end: '09:35', subject: 'Ona tili' },
    { day: 3, start: '09:40', end: '10:25', subject: 'Informatika' },
    { day: 3, start: '10:30', end: '11:15', subject: 'Biologiya' },
    { day: 3, start: '11:20', end: '12:05', subject: 'Tarbiya' },
    // Payshanba
    { day: 4, start: '08:00', end: '08:45', subject: 'Tarix' },
    { day: 4, start: '08:50', end: '09:35', subject: 'Ingliz tili' },
    { day: 4, start: '09:40', end: '10:25', subject: 'Biologiya' },
    { day: 4, start: '10:30', end: '11:15', subject: 'Fizika' },
    { day: 4, start: '11:20', end: '12:05', subject: 'Matematika' },
    // Juma
    { day: 5, start: '08:00', end: '08:45', subject: 'Fizika' },
    { day: 5, start: '08:50', end: '09:35', subject: 'Matematika' },
    { day: 5, start: '09:40', end: '10:25', subject: 'Jismoniy tarbiya' },
    { day: 5, start: '10:30', end: '11:15', subject: 'Ona tili' },
    { day: 5, start: '11:20', end: '12:05', subject: 'Ingliz tili' },
    // Shanba
    { day: 6, start: '08:00', end: '08:45', subject: 'Informatika' },
    { day: 6, start: '08:50', end: '09:35', subject: 'Ingliz tili' },
    { day: 6, start: '09:40', end: '10:25', subject: 'Tarbiya' },
    { day: 6, start: '10:30', end: '11:15', subject: 'Tarix' },
    { day: 6, start: '11:20', end: '12:05', subject: 'Biologiya' }
  ];

  const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
  const newSchedule: ScheduleItem[] = [];

  defaultSchedule.forEach(item => {
    const subjectId = subjectMap.get(item.subject);
    if (subjectId) {
      newSchedule.push({
        id: nanoid(),
        user_id: userId,
        subject_id: subjectId,
        day_of_week: item.day,
        start_time: item.start,
        end_time: item.end
      });
    }
  });

  set(KEYS.SCHEDULE, [...schedule, ...newSchedule]);
};

// --- API Methods ---

export const api = {
  auth: {
    login: async (username: string, password: string): Promise<User> => {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 500));
      
      const users = get<User>(KEYS.USERS);
      const user = users.find(u => u.username === username && u.password === password);
      
      if (!user) throw new Error('Login yoki parol xato!');
      
      const { password: _, ...safeUser } = user;
      return safeUser;
    },
    
    register: async (username: string, password: string, full_name: string): Promise<User> => {
      await new Promise(r => setTimeout(r, 500));
      
      const users = get<User>(KEYS.USERS);
      if (users.find(u => u.username === username)) {
        throw new Error('Bu foydalanuvchi nomi band.');
      }

      const newUser: User = {
        id: nanoid(),
        username,
        password,
        full_name
      };

      set(KEYS.USERS, [...users, newUser]);
      populateDefaults(newUser.id);

      const { password: _, ...safeUser } = newUser;
      return safeUser;
    }
  },

  subjects: {
    list: async (userId: string): Promise<Subject[]> => {
      const subjects = get<Subject>(KEYS.SUBJECTS);
      return subjects.filter(s => s.user_id === userId);
    },
    
    create: async (userId: string, data: Omit<Subject, 'id' | 'user_id'>): Promise<Subject> => {
      const subjects = get<Subject>(KEYS.SUBJECTS);
      const newSubject = { ...data, id: nanoid(), user_id: userId };
      set(KEYS.SUBJECTS, [...subjects, newSubject]);
      return newSubject;
    }
  },

  schedule: {
    list: async (userId: string) => {
      const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
      const subjects = get<Subject>(KEYS.SUBJECTS);
      
      // Auto-populate if empty
      const userSchedule = schedule.filter(s => s.user_id === userId);
      if (userSchedule.length === 0) {
        populateDefaults(userId);
        // Re-fetch
        return api.schedule.list(userId);
      }

      return userSchedule.map(item => {
        const subject = subjects.find(s => s.id === item.subject_id);
        return {
          ...item,
          subject_name: subject?.name || 'Unknown',
          teacher: subject?.teacher,
          room: subject?.room,
          color: subject?.color || 'gray'
        };
      }).sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time));
    },

    create: async (userId: string, data: Omit<ScheduleItem, 'id' | 'user_id'>) => {
      const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
      const newItem = { ...data, id: nanoid(), user_id: userId };
      set(KEYS.SCHEDULE, [...schedule, newItem]);
      return newItem;
    },

    update: async (userId: string, id: string, data: Partial<ScheduleItem>) => {
      const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
      const index = schedule.findIndex(s => s.id === id && s.user_id === userId);
      if (index !== -1) {
        schedule[index] = { ...schedule[index], ...data };
        set(KEYS.SCHEDULE, schedule);
      }
    },

    delete: async (userId: string, id: string) => {
      const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
      const newSchedule = schedule.filter(s => !(s.id === id && s.user_id === userId));
      set(KEYS.SCHEDULE, newSchedule);
    },

    reset: async (userId: string) => {
      const schedule = get<ScheduleItem>(KEYS.SCHEDULE);
      // Remove user's schedule
      const otherSchedules = schedule.filter(s => s.user_id !== userId);
      set(KEYS.SCHEDULE, otherSchedules);
      // Populate defaults
      populateDefaults(userId);
    }
  },

  homework: {
    list: async (userId: string) => {
      const homework = get<HomeworkItem>(KEYS.HOMEWORK);
      const subjects = get<Subject>(KEYS.SUBJECTS);
      
      return homework
        .filter(h => h.user_id === userId)
        .map(h => {
          const subject = subjects.find(s => s.id === h.subject_id);
          return {
            ...h,
            subject_name: subject?.name || 'Unknown',
            subject_color: subject?.color || 'gray'
          };
        })
        .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
    },

    create: async (userId: string, data: Omit<HomeworkItem, 'id' | 'user_id' | 'is_completed' | 'created_at'>) => {
      const homework = get<HomeworkItem>(KEYS.HOMEWORK);
      const newItem = {
        ...data,
        id: nanoid(),
        user_id: userId,
        is_completed: false,
        created_at: new Date().toISOString()
      };
      set(KEYS.HOMEWORK, [...homework, newItem]);
      return newItem;
    },

    toggle: async (userId: string, id: string) => {
      const homework = get<HomeworkItem>(KEYS.HOMEWORK);
      const index = homework.findIndex(h => h.id === id && h.user_id === userId);
      if (index !== -1) {
        homework[index].is_completed = !homework[index].is_completed;
        set(KEYS.HOMEWORK, homework);
      }
    }
  }
};
