import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let sqliteDb: DatabaseSync | null = null;
let dbMode: 'mongodb' | 'sqlite' = 'sqlite';

export function getDbMode(): 'mongodb' | 'sqlite' {
  return dbMode;
}

export function getSqliteDb(): DatabaseSync {
  if (!sqliteDb) {
    throw new Error('Local database is not initialized.');
  }
  return sqliteDb;
}

function initSqliteSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      studentType TEXT NOT NULL DEFAULT 'College Student',
      theme TEXT NOT NULL DEFAULT 'light',
      deadlineReminders INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  const userColumns = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>;
  if (!userColumns.some((col) => col.name === 'studentType')) {
    db.exec(`ALTER TABLE users ADD COLUMN studentType TEXT NOT NULL DEFAULT 'College Student'`);
  }

  db.exec(`

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      startDate TEXT NOT NULL,
      dueDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      notes TEXT NOT NULL DEFAULT '',
      completedAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_user_due ON tasks(userId, dueDate);
    CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(userId, status);

    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      assignedDate TEXT NOT NULL,
      deadline TEXT NOT NULL,
      priority TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Not Started',
      submittedAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_assignments_user_deadline ON assignments(userId, deadline);

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      dedupeKey TEXT,
      isRead INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(userId, createdAt DESC);

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      action TEXT NOT NULL,
      entityType TEXT NOT NULL,
      entityTitle TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_activities_user_created ON activities(userId, createdAt DESC);
  `);
}

export async function connectDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
      dbMode = 'mongodb';
      console.log('Connected to MongoDB via Mongoose');
      return;
    } catch (err) {
      console.error('MongoDB connection failed, falling back to local persistent database:', (err as Error).message);
    }
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'studyflow.db');
  sqliteDb = new DatabaseSync(dbPath);
  initSqliteSchema(sqliteDb);
  dbMode = 'sqlite';
  console.log('Initialized local persistent database at ./data/studyflow.db');
}
