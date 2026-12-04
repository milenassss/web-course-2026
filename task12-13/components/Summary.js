import { money } from '@/lib/format';

/**
 * Сводка «Доходы / Расходы / Баланс» по загруженной выборке.
 * @param {{ transactions: Array<{ amount: number, type: 'income' | 'expense' }> }} props
 */
export default function Summary({ transactions }) {
  // Считаем в копейках, чтобы избежать ошибок сложения дробных сумм.
  const sum = type => transactions.reduce(
    (total, t) => total + (t.type === type ? Math.round(Number(t.amount) * 100) : 0), 0,
  );
  const income = sum('income');
  const expense = sum('expense');
  return (
    <section className="summary" aria-label="Сводка по выбранным операциям">
      <article><span>Доходы</span><strong className="income">{money(income / 100)}</strong></article>
      <article><span>Расходы</span><strong className="expense">{money(expense / 100)}</strong></article>
      <article><span>Баланс</span><strong>{money((income - expense) / 100)}</strong></article>
    </section>
  );
}
