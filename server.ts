import express from 'express';
import { createServer as createViteServer } from 'vite';
import db from './src/db.ts';
import crypto from 'crypto';

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper for hashing passwords (simple for demo)
const hashPassword = (password: string) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// --- API Routes ---

// Helper to populate default data
const populateDefaults = (userId: number | bigint) => {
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

  const subjectMap = new Map();
  const getSubject = db.prepare('SELECT id FROM subjects WHERE user_id = ? AND name = ?');
  const insertSubject = db.prepare('INSERT INTO subjects (user_id, name, teacher, room, color) VALUES (?, ?, ?, ?, ?)');

  for (const sub of defaultSubjects) {
    let subject = getSubject.get(userId, sub.name);
    if (subject) {
      subjectMap.set(sub.name, subject.id);
    } else {
      const result = insertSubject.run(userId, sub.name, sub.teacher, sub.room, sub.color);
      subjectMap.set(sub.name, result.lastInsertRowid);
    }
  }

  // Default Schedule (6 days, 5 classes)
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

  const insertSchedule = db.prepare('INSERT INTO schedule (user_id, subject_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?, ?)');

  for (const item of defaultSchedule) {
    const subjectId = subjectMap.get(item.subject);
    if (subjectId) {
      insertSchedule.run(userId, subjectId, item.day, item.start, item.end);
    }
  }
};

// Register
app.post('/api/auth/register', (req, res) => {
  let { username, password, full_name } = req.body;
  
  if (!username || !password || !full_name) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  // Normalize inputs
  username = username.trim().toLowerCase();
  password = password.trim();
  full_name = full_name.trim();

  try {
    const hashedPassword = hashPassword(password);
    
    const transaction = db.transaction(() => {
      const stmt = db.prepare('INSERT INTO users (username, password, full_name) VALUES (?, ?, ?)');
      const info = stmt.run(username, hashedPassword, full_name);
      const userId = info.lastInsertRowid;
      
      populateDefaults(userId);

      return { id: userId, username, full_name };
    });

    const user = transaction();
    res.json(user);
  } catch (err: any) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Bu foydalanuvchi nomi band. Boshqa nom tanlang.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  let { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  // Normalize inputs
  username = username.trim().toLowerCase();
  password = password.trim();

  const hashedPassword = hashPassword(password);
  const stmt = db.prepare('SELECT id, username, full_name FROM users WHERE username = ? AND password = ?');
  const user = stmt.get(username, hashedPassword);

  if (user) {
    res.json(user);
  } else {
    res.status(401).json({ error: 'Login yoki parol xato!' });
  }
});

// Get Subjects
app.get('/api/subjects', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const stmt = db.prepare('SELECT * FROM subjects WHERE user_id = ?');
  const subjects = stmt.all(userId);
  res.json(subjects);
});

// Create Subject
app.post('/api/subjects', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  
  const { name, teacher, room, color } = req.body;
  const stmt = db.prepare('INSERT INTO subjects (user_id, name, teacher, room, color) VALUES (?, ?, ?, ?, ?)');
  const info = stmt.run(userId, name, teacher, room, color || 'blue');
  res.json({ id: info.lastInsertRowid, name, teacher, room, color });
});

// Get Schedule
app.get('/api/schedule', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  let stmt = db.prepare(`
    SELECT s.id, s.day_of_week, s.start_time, s.end_time, sub.name as subject_name, sub.teacher, sub.room, sub.color, sub.id as subject_id
    FROM schedule s
    JOIN subjects sub ON s.subject_id = sub.id
    WHERE s.user_id = ?
    ORDER BY s.day_of_week, s.start_time
  `);
  let schedule = stmt.all(userId);

  // Auto-populate if empty
  if (schedule.length === 0) {
    const transaction = db.transaction(() => {
      populateDefaults(userId);
    });
    transaction();
    schedule = stmt.all(userId);
  }

  res.json(schedule);
});

// Add to Schedule
app.post('/api/schedule', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { subject_id, day_of_week, start_time, end_time } = req.body;
  const stmt = db.prepare('INSERT INTO schedule (user_id, subject_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?, ?)');
  const info = stmt.run(userId, subject_id, day_of_week, start_time, end_time);
  res.json({ id: info.lastInsertRowid });
});

// Update Schedule
app.put('/api/schedule/:id', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { subject_id, day_of_week, start_time, end_time } = req.body;
  const stmt = db.prepare('UPDATE schedule SET subject_id = ?, day_of_week = ?, start_time = ?, end_time = ? WHERE id = ? AND user_id = ?');
  stmt.run(subject_id, day_of_week, start_time, end_time, req.params.id, userId);
  res.json({ success: true });
});

// Delete from Schedule
app.delete('/api/schedule/:id', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  
  const stmt = db.prepare('DELETE FROM schedule WHERE id = ? AND user_id = ?');
  stmt.run(req.params.id, userId);
  res.json({ success: true });
});

// Get Homework
app.get('/api/homework', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const stmt = db.prepare(`
    SELECT h.*, s.name as subject_name, s.color as subject_color
    FROM homework h
    JOIN subjects s ON h.subject_id = s.id
    WHERE h.user_id = ?
    ORDER BY h.due_date ASC
  `);
  const homework = stmt.all(userId);
  res.json(homework);
});

// Add Homework
app.post('/api/homework', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { subject_id, title, description, due_date } = req.body;
  const stmt = db.prepare('INSERT INTO homework (user_id, subject_id, title, description, due_date) VALUES (?, ?, ?, ?, ?)');
  const info = stmt.run(userId, subject_id, title, description, due_date);
  res.json({ id: info.lastInsertRowid });
});

// Toggle Homework
app.patch('/api/homework/:id/toggle', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const stmt = db.prepare('UPDATE homework SET is_completed = NOT is_completed WHERE id = ? AND user_id = ?');
  stmt.run(req.params.id, userId);
  res.json({ success: true });
});


// Reset Schedule
app.post('/api/schedule/reset', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const transaction = db.transaction(() => {
      // 1. Delete existing schedule
      db.prepare('DELETE FROM schedule WHERE user_id = ?').run(userId);
      
      // 2. Populate defaults
      populateDefaults(userId);
    });

    transaction();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Server Setup ---

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
