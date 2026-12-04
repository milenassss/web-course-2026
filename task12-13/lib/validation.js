export function validId(value) {
  return /^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value)) && Number(value) > 0;
}
export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function categoryError(body) {
  if (!body || typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 60) {
    return 'Название категории обязательно: от 1 до 60 символов.';
  }
  if (!['income', 'expense'].includes(body.type)) return 'Тип должен быть income или expense.';
  return '';
}
export function transactionError(body, db) {
  if (!body || typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0 ||
      body.amount > 1e12 || Math.abs(body.amount * 100 - Math.round(body.amount * 100)) > 0.0001) {
    return 'Сумма должна быть положительным числом с максимум двумя знаками после запятой.';
  }
  if (!Number.isSafeInteger(body.category_id) || !db.prepare('SELECT id FROM categories WHERE id = ?').get(body.category_id)) {
    return 'Указанная категория не существует.';
  }
  if (!validDate(body.date)) return 'Укажите существующую дату в формате ГГГГ-ММ-ДД.';
  if (body.comment !== undefined && (typeof body.comment !== 'string' || body.comment.length > 300)) {
    return 'Комментарий должен быть строкой до 300 символов.';
  }
  return '';
}
export function filterError(query) {
  if (query.type !== undefined && !['income', 'expense'].includes(query.type)) return 'Некорректный тип операции.';
  if (query.category_id !== undefined && !validId(query.category_id)) return 'Некорректный id категории.';
  if (query.from !== undefined && !validDate(query.from)) return 'Некорректная дата «с».';
  if (query.to !== undefined && !validDate(query.to)) return 'Некорректная дата «по».';
  if (query.from && query.to && query.from > query.to) return 'Дата «с» должна быть не позже даты «по».';
  return '';
}
