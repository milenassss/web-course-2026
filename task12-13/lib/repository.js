import { db } from './db.js';

const select = `SELECT t.*, c.type, c.name AS category_name
  FROM transactions t JOIN categories c ON c.id = t.category_id`;

export function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY id').all();
}
export function categoryExists(name, type) {
  return db.prepare('SELECT name FROM categories WHERE type = ?').all(type)
    .some(category => category.name.toLocaleLowerCase() === name.toLocaleLowerCase());
}
export function insertCategory(name, type) {
  const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
  return { id: Number(result.lastInsertRowid), name, type };
}

export function getTransactions(filters = {}) {
  const clauses = [], params = [];
  if (filters.type) { clauses.push('c.type = ?'); params.push(filters.type); }
  if (filters.category_id) { clauses.push('t.category_id = ?'); params.push(Number(filters.category_id)); }
  if (filters.from) { clauses.push('t.date >= ?'); params.push(filters.from); }
  if (filters.to) { clauses.push('t.date <= ?'); params.push(filters.to); }
  const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
  // Фильтрация выполняется в SQL. Значения передаются параметрами, а не вставляются строкой.
  return db.prepare(`${select}${where} ORDER BY t.date DESC, t.id DESC`).all(...params);
}
export function getTransaction(id) {
  return db.prepare(`${select} WHERE t.id = ?`).get(id);
}
export function insertTransaction(body) {
  const result = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
    .run(body.amount, body.category_id, body.date, body.comment?.trim() || '');
  return getTransaction(result.lastInsertRowid);
}
export function replaceTransaction(id, body) {
  db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
    .run(body.amount, body.category_id, body.date, body.comment?.trim() || '', id);
  return getTransaction(id);
}
export function removeTransaction(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
}
