'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as api from '@/lib/api';
import TransactionForm from '@/components/TransactionForm';
import CategoryForm from '@/components/CategoryForm';

// Страница добавления: форма операции → POST /api/transactions, создание категории → POST /api/categories.
export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories()
      .then(setCategories)
      .catch(error => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(data) {
    await api.addTransaction(data);
    router.push('/');
  }

  if (loading) return <p className="status">Загрузка категорий…</p>;
  if (loadError) return <p className="status error">{loadError}</p>;

  return (
    <>
      <section className="panel">
        <h2>Новая операция</h2>
        <TransactionForm categories={categories} submitLabel="Добавить" onSubmit={handleAdd} />
      </section>
      <section className="panel">
        <h2>Новая категория</h2>
        <CategoryForm onCreated={category => setCategories(prev => [...prev, category])} />
      </section>
    </>
  );
}
