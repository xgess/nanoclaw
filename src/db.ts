import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

import { STORE_DIR } from './config.js';

let db: Database.Database;

export function initDatabase(): void {
  const dbPath = path.join(STORE_DIR, 'messages.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  db = new Database(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      is_bot_message INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);

    CREATE TABLE IF NOT EXISTS state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

export function storeMessage(msg: {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  is_bot_message: boolean;
}): void {
  db.prepare(
    'INSERT OR IGNORE INTO messages (id, sender, content, timestamp, is_bot_message) VALUES (?, ?, ?, ?, ?)',
  ).run(msg.id, msg.sender, msg.content, msg.timestamp, msg.is_bot_message ? 1 : 0);
}

export function getRecentMessages(limit: number = 20): Array<{
  sender: string;
  content: string;
  timestamp: string;
  is_bot_message: boolean;
}> {
  return db
    .prepare(
      'SELECT sender, content, timestamp, is_bot_message FROM messages ORDER BY timestamp DESC LIMIT ?',
    )
    .all(limit)
    .reverse() as Array<{
    sender: string;
    content: string;
    timestamp: string;
    is_bot_message: boolean;
  }>;
}

export function getState(key: string): string | undefined {
  const row = db.prepare('SELECT value FROM state WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row?.value;
}

export function setState(key: string, value: string): void {
  db.prepare('INSERT OR REPLACE INTO state (key, value) VALUES (?, ?)').run(
    key,
    value,
  );
}

export function getSessionId(): string | undefined {
  return getState('session_id');
}

export function setSessionId(id: string): void {
  setState('session_id', id);
}
