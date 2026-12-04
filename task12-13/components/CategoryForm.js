'use client';

import { useState } from 'react';
import * as api from '@/lib/api';

/**
 * Создание своей категории → POST /api/categories.
 * @param {{ onCreated: (category: { id: number, name: string, type: string }) => void }} props
 */
export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    if (!name.trim()) { setError('Введите название категории.'); return; }
    setError('');
    setSaving(true);
    try {
      const category = await api.addCategory({ name: name.trim(), type });
      onCreated(category);
      setName('');
      setMessage(`Категория «${category.name}» создана.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={saving}>
        <div className="fields">
          <label>Название
            <input maxLength={60} value={name} aria-invalid={Boolean(error)} onChange={e => setName(e.target.value)} />
            <small className="error">{error}</small>
          </label>
          <label>Тип
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
        </div>
        <button type="submit">Создать категорию</button>
        <p role="status">{message}</p>
      </fieldset>
    </form>
  );
}
