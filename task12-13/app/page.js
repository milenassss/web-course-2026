'use client';

import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import { loadSettings, saveSettings, defaultFilters } from '@/lib/settings';
import Summary from '@/components/Summary';
import Filters from '@/components/Filters';
import TransactionList from '@/components/TransactionList';

// Главная: список операций + сводка + фильтры (фильтры уходят на сервер в GET-запросе).
export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [filterError, setFilterError] = useState('');
  const [status, setStatus] = useState({ text: 'Загрузка…', error: false });
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);

  async function load() {
    setBusy(true);
    setStatus({ text: 'Загрузка…', error: false });
    try {
      const loadedCategories = await api.getCategories();
      const saved = loadSettings();
      // Если сохранённой категории уже нет — сбрасываем этот фильтр.
      if (!loadedCategories.some(c => String(c.id) === saved.category_id)) saved.category_id = '';
      setCategories(loadedCategories);
      setFilters(saved);
      setTransactions(await api.getTransactions(saved));
      setReady(true);
      setStatus({ text: 'Данные загружены', error: false });
    } catch (error) {
      setStatus({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function applyFilters(next) {
    if (next.from && next.to && next.from > next.to) {
      setFilters(next);
      setFilterError('Дата «с» должна быть не позже даты «по».');
      return;
    }
    setFilterError('');
    const previous = filters;
    setFilters(next);
    setBusy(true);
    setStatus({ text: 'Загрузка выборки…', error: false });
    try {
      // Фильтрация выполняется сервером в SQL, клиент только отображает результат.
      setTransactions(await api.getTransactions(next));
      const saved = saveSettings(next);
      setStatus({ text: saved ? 'Фильтры применены' : 'Фильтры применены, но настройки не удалось сохранить.', error: false });
    } catch (error) {
      setFilters(previous);
      setStatus({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setBusy(true);
    setStatus({ text: 'Удаление…', error: false });
    try {
      await api.deleteTransaction(id);
      setTransactions(await api.getTransactions(filters));
      setStatus({ text: 'Операция удалена', error: false });
    } catch (error) {
      setStatus({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Summary transactions={transactions} />
      <p className={status.error ? 'status error' : 'status'} role="status" aria-live="polite">{status.text}</p>
      {status.error && !ready && <button type="button" onClick={load}>Повторить загрузку</button>}
      <section className="panel">
        <h2>История операций</h2>
        <Filters filters={filters} categories={categories} disabled={busy || !ready}
          error={filterError} onChange={applyFilters} />
        <p className="muted">Операций: {transactions.length}. Сводка по текущей выборке.</p>
        <TransactionList transactions={transactions} busy={busy} onDelete={handleDelete} />
      </section>
    </>
  );
}
