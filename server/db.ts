import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

export type Db = Database.Database;

export const ADMIN_EMAIL = "admin@gmail.com";

/** Opens (and creates) the SQLite database, its schema and the seed rows. */
export function openDatabase(file: string = process.env.DB_FILE ?? "data/app.db"): Db {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      phone TEXT,
      age INTEGER,
      occupation TEXT,
      interests TEXT NOT NULL DEFAULT '[]',
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin','member')),
      join_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE IF NOT EXISTS financial_data (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL UNIQUE CHECK (type IN ('ganesh_chanda','marriage_gold')),
      current_amount REAL,
      target_amount REAL,
      total_fund REAL,
      contributors INTEGER,
      total_members INTEGER,
      recent_support REAL,
      last_recipient TEXT
    );
    CREATE TABLE IF NOT EXISTS contributions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      fund_type TEXT NOT NULL CHECK (fund_type IN ('ganesh_chanda','marriage_gold')),
      amount REAL NOT NULL CHECK (amount > 0),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      file_type TEXT NOT NULL CHECK (file_type IN ('image','video')),
      file_size INTEGER,
      description TEXT,
      uploaded_by TEXT,
      uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );
  `);
  seed(db);
  return db;
}

function seed(db: Db) {
  const hasAdmin = db.prepare("SELECT 1 FROM users WHERE email = ?").get(ADMIN_EMAIL);
  if (!hasAdmin) {
    // Demo default; override with ADMIN_PASSWORD for anything real.
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD ?? "admin@123", 10);
    db.prepare(
      "INSERT INTO users (id, name, email, password_hash, role, join_date) VALUES (?, 'Admin', ?, ?, 'admin', date('now'))",
    ).run("admin-1", ADMIN_EMAIL, hash);
  }
  const insertFund = db.prepare(
    "INSERT OR IGNORE INTO financial_data (id, type, current_amount, target_amount, total_fund, contributors, total_members, recent_support, last_recipient) VALUES (?,?,?,?,?,?,?,?,?)",
  );
  insertFund.run("fund-ganesh", "ganesh_chanda", 25500, 50000, null, 0, 0, null, null);
  insertFund.run("fund-marriage", "marriage_gold", null, null, 1000, 0, 0, 0, "N/A");
}
