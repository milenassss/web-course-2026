// Все запросы к API. Пути относительные: API — часть того же Next.js-приложения.
async function request(path, method = 'GET', data) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`/api${path}`, {
      method,
      signal: controller.signal,
      cache: 'no-store',
      headers: data === undefined ? {} : { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const error = new Error(body.error || `Ошибка сервера: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Сервер не ответил вовремя. Повторите запрос.');
    if (error instanceof TypeError) throw new Error('Нет связи с сервером.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
  return request(`/transactions?${params}`);
}
export const getTransaction = id => request(`/transactions/${encodeURIComponent(id)}`);
export const getCategories = () => request('/categories');
export const addCategory = data => request('/categories', 'POST', data);
export const addTransaction = data => request('/transactions', 'POST', data);
export const updateTransaction = (id, data) => request(`/transactions/${encodeURIComponent(id)}`, 'PUT', data);
export const deleteTransaction = id => request(`/transactions/${encodeURIComponent(id)}`, 'DELETE');
