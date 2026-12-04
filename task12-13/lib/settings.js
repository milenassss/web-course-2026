// В localStorage хранятся только настройки интерфейса (последний фильтр), не операции.
const KEY = 'zen-money-next-filters';

export const defaultFilters = () => ({ type: '', category_id: '', from: '', to: '' });

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const filters = defaultFilters();
    Object.keys(filters).forEach(key => {
      if (saved && typeof saved[key] === 'string') filters[key] = saved[key];
    });
    return filters;
  } catch {
    return defaultFilters();
  }
}

export function saveSettings(filters) {
  try {
    localStorage.setItem(KEY, JSON.stringify(filters));
    return true;
  } catch {
    return false;
  }
}
