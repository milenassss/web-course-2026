import { defaultFilters } from '@/lib/settings';

/**
 * Фильтры по типу, категории и диапазону дат. Сами не фильтруют —
 * передают новые значения наверх, а страница отправляет их в GET-запрос.
 * @param {{
 *   filters: { type: string, category_id: string, from: string, to: string },
 *   categories: Array<{ id: number, name: string, type: string }>,
 *   disabled: boolean,
 *   error: string,
 *   onChange: (next: object) => void,
 * }} props
 */
export default function Filters({ filters, categories, disabled, error, onChange }) {
  const change = event => onChange({ ...filters, [event.target.name]: event.target.value });
  return (
    <>
      <form className="fields" onSubmit={event => event.preventDefault()}>
        <label>Тип
          <select name="type" value={filters.type} onChange={change} disabled={disabled}>
            <option value="">Все</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>
        </label>
        <label>Категория
          <select name="category_id" value={filters.category_id} onChange={change} disabled={disabled}>
            <option value="">Все категории</option>
            {categories.map(c => (
              <option key={c.id} value={String(c.id)}>
                {c.name} · {c.type === 'income' ? 'доход' : 'расход'}
              </option>
            ))}
          </select>
        </label>
        <label>Дата с
          <input type="date" name="from" value={filters.from} onChange={change} disabled={disabled} />
        </label>
        <label>Дата по
          <input type="date" name="to" value={filters.to} onChange={change} disabled={disabled} />
        </label>
        <button type="button" className="secondary" disabled={disabled} onClick={() => onChange(defaultFilters())}>
          Сбросить фильтры
        </button>
      </form>
      <p className="error" role="alert">{error}</p>
    </>
  );
}
