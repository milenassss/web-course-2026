import Link from 'next/link';
import { money } from '@/lib/format';

/**
 * Список операций, уже отфильтрованный и отсортированный SQL-запросом на сервере.
 * @param {{
 *   transactions: Array<{ id: number, amount: number, type: string, category_name: string, date: string, comment: string }>,
 *   busy: boolean,
 *   onDelete: (id: number) => void,
 * }} props
 */
export default function TransactionList({ transactions, busy, onDelete }) {
  if (!transactions.length) return <p>Операций нет. Добавьте новую или измените фильтры.</p>;
  return (
    <div className="transactions" aria-busy={busy}>
      {transactions.map(t => (
        <article key={t.id} className="transaction">
          <div>
            <h3>{t.category_name}</h3>
            <p>{t.date}</p>
            <p>{t.comment || 'Без комментария'}</p>
            <div className="actions">
              <Link className="button secondary" href={`/transaction/${t.id}`}>Подробнее</Link>
              <button type="button" className="secondary" disabled={busy} onClick={() => onDelete(t.id)}>
                Удалить
              </button>
            </div>
          </div>
          <strong className={t.type}>{t.type === 'income' ? '+' : '−'}{money(t.amount)}</strong>
        </article>
      ))}
    </div>
  );
}
