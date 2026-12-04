'use client';

import { useEffect, useState } from 'react';
import { today } from '@/lib/format';

const validAmount = amount =>
  Number.isFinite(amount) && amount > 0 && amount <= 1e12 &&
  Math.abs(amount * 100 - Math.round(amount * 100)) <= 0.0001;

/**
 * Форма операции — для добавления (/add) и для редактирования (/transaction/[id]).
 * Клиентская проверка нужна для удобства, сервер всё равно проверяет данные сам.
 * @param {{
 *   categories: Array<{ id: number, name: string, type: string }>,
 *   initial?: { type: string, category_id: number, amount: number, date: string, comment: string },
 *   submitLabel: string,
 *   onSubmit: (data: { amount: number, category_id: number, date: string, comment: string }) => Promise<void>,
 *   onCancel?: () => void,
 * }} props
 */
export default function TransactionForm({ categories, initial, submitLabel, onSubmit, onCancel }) {
  const [type, setType] = useState(initial?.type ?? 'expense');
  const [categoryId, setCategoryId] = useState(initial ? String(initial.category_id) : '');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Сегодняшняя дата ставится в браузере, а не при сборке страницы.
  useEffect(() => {
    if (!initial) setDate(today());
  }, [initial]);

  const options = categories.filter(c => c.type === type);

  function validate() {
    const next = {};
    if (!validAmount(Number(amount))) next.amount = 'Введите положительную сумму с точностью до копеек.';
    if (!options.some(c => String(c.id) === categoryId)) next.categoryId = 'Выберите категорию.';
    if (!date) next.date = 'Укажите дату.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSaving(true);
    try {
      await onSubmit({
        amount: Math.round(Number(amount) * 100) / 100,
        category_id: Number(categoryId),
        date,
        comment: comment.trim(),
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={saving}>
        <div className="fields">
          <label>Сумма, BYN
            <input type="number" min="0.01" step="0.01" value={amount}
              aria-invalid={Boolean(errors.amount)} onChange={e => setAmount(e.target.value)} />
            <small className="error">{errors.amount}</small>
          </label>
          <label>Тип
            <select value={type} onChange={e => { setType(e.target.value); setCategoryId(''); }}>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
          <label>Категория
            <select value={categoryId} aria-invalid={Boolean(errors.categoryId)}
              onChange={e => setCategoryId(e.target.value)}>
              <option value="">Выберите категорию</option>
              {options.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
            </select>
            <small className="error">{errors.categoryId}</small>
          </label>
          <label>Дата
            <input type="date" value={date} aria-invalid={Boolean(errors.date)}
              onChange={e => setDate(e.target.value)} />
            <small className="error">{errors.date}</small>
          </label>
          <label className="wide">Комментарий
            <input maxLength={300} value={comment} onChange={e => setComment(e.target.value)} />
          </label>
        </div>
        <p className="error" role="alert">{serverError}</p>
        <div className="actions">
          <button type="submit">{saving ? 'Сохранение…' : submitLabel}</button>
          {onCancel && <button type="button" className="secondary" onClick={onCancel}>Отмена</button>}
        </div>
      </fieldset>
    </form>
  );
}
