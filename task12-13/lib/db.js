import Database from 'better-sqlite3';
import path from 'node:path';

// Локально база лежит в корне проекта. На Vercel писать можно только в /tmp,
// поэтому там файл создаётся заново при каждом холодном старте функции.
function databasePath() {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  if (process.env.VERCEL) return '/tmp/database.sqlite';
  return path.join(process.cwd(), 'database.sqlite');
}

function openDatabase() {
  const db = new Database(databasePath());
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  // Структура таблиц такая же, как в Express-сервере из лабораторной 10–11.
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL CHECK(amount > 0),
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);
  if (db.prepare('SELECT COUNT(*) AS count FROM categories').get().count === 0) {
    db.transaction(() => {
      const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
      insert.run('Еда', 'expense');
      insert.run('Зарплата', 'income');
      insert.run('Транспорт', 'expense');
    })();
  }
  return db;
}

// Одно соединение на весь процесс. globalThis нужен, чтобы в режиме разработки
// горячая перезагрузка модулей не открывала базу повторно.
export const db = globalThis.zenMoneyDb ?? openDatabase();
if (process.env.NODE_ENV !== 'production') globalThis.zenMoneyDb = db;
