export const money = value =>
  new Intl.NumberFormat('ru-BY', { style: 'currency', currency: 'BYN' }).format(value);

export const typeLabel = type => (type === 'income' ? 'Доход' : 'Расход');

export function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
