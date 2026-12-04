'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import * as api from '@/lib/api';
import { money, typeLabel } from '@/lib/format';
import TransactionForm from '@/components/TransactionForm';

// Динамический роут: id берётся из URL /transaction/5 → GET /api/transactions/5.
export default function TransactionPage() {
  const { id } = useParams();
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([api.getTransaction(id), api.getCategories()])
      .then(([loadedTransaction, loadedCategories]) => {
        setTransaction(loadedTransaction);
        setCategories(loadedCategories);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdate(data) {
    setTransaction(await api.updateTransaction(id, data));
    setEditing(false);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deleteTransaction(id);
      router.push('/');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  if (loading) return <p className="status">Загрузка…</p>;
  if (!transaction) {
    return (
      <section className="panel">
        <p className="error">{error}</p>
        <Link href="/">← К списку операций</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <Link href="/">← К списку операций</Link>
      <h2>Операция №{transaction.id}</h2>
      {editing ? (
        <TransactionForm categories={categories} initial={transaction} submitLabel="Сохранить"
          onSubmit={handleUpdate} onCancel={() => setEditing(false)} />
      ) : (
        <>
          <dl className="details">
            <dt>Сумма</dt>
            <dd className={transaction.type}>
              {transaction.type === 'income' ? '+' : '−'}{money(transaction.amount)}
            </dd>
            <dt>Тип</dt><dd>{typeLabel(transaction.type)}</dd>
            <dt>Категория</dt><dd>{transaction.category_name}</dd>
            <dt>Дата</dt><dd>{transaction.date}</dd>
            <dt>Комментарий</dt><dd>{transaction.comment || 'Без комментария'}</dd>
          </dl>
          <p className="error" role="alert">{error}</p>
          <div className="actions">
            <button type="button" onClick={() => setEditing(true)} disabled={deleting}>Изменить</button>
            <button type="button" className="secondary" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Удаление…' : 'Удалить'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
