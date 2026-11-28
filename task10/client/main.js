import * as api from './api.js';
import { loadSettings, saveSettings, defaultFilters } from './settings.js';
import { renderCategories, renderSummary, renderTransactions, clearErrors, showFieldError } from './ui.js';
import { resetForm, fillForm, readTransaction, updateCategoryOptions } from './form.js';

const $ = selector => document.querySelector(selector);
const form = $('#transaction-form'), filtersForm = $('#filters');
const state = { transactions: [], categories: [], filters: loadSettings(), editingId: null, busy: false, ready: false };

function status(message, error = false) {
  $('#status').textContent = message; $('#status').classList.toggle('error', error);
}
function render() {
  renderSummary(state.transactions);
  renderTransactions(state.transactions, state.categories, state.busy);
  $('#transaction-fields').disabled = state.busy || !state.ready;
  $('#category-fields').disabled = state.busy || !state.ready;
  Array.from(filtersForm.elements).forEach(el => { el.disabled = state.busy || !state.ready; });
  $('#reload').disabled = state.busy;
}
function syncCategories() {
  renderCategories(filtersForm.elements.category_id, state.categories, 'Все категории', state.filters.category_id);
  if (!filtersForm.elements.category_id.value) state.filters.category_id = '';
}
async function refreshTransactions() {
  // Фильтрация выполняется сервером в SQL, клиент только отображает результат.
  state.transactions = await api.getTransactions(state.filters);
}
async function load() {
  if (state.busy) return;
  state.busy = true; status('Загрузка…'); $('#reload').hidden = true; render();
  try {
    state.categories = await api.getCategories(); syncCategories();
    await refreshTransactions(); state.ready = true;
    state.editingId = null; resetForm(state.categories); status('Данные загружены');
  } catch (error) { status(error.message, true); $('#reload').hidden = false; }
  finally { state.busy = false; render(); }
}
async function mutate(action, message) {
  if (state.busy) return;
  state.busy = true; status('Сохранение…'); render();
  try {
    await action();
    // GET после записи возвращает актуальную выборку, включая действующие фильтры.
    await refreshTransactions(); status(message);
  } catch (error) {
    status(`${error.message} Нажмите «Повторить загрузку», чтобы сверить данные с сервером.`, true);
    $('#reload').hidden = false;
  } finally { state.busy = false; render(); }
}
form.addEventListener('submit', event => {
  event.preventDefault(); if (state.busy || !state.ready) return;
  const data = readTransaction(state.categories); if (!data) return;
  const id = state.editingId;
  mutate(async () => {
    if (id === null) await api.addTransaction(data);
    else await api.updateTransaction(id, data);
    state.editingId = null; resetForm(state.categories);
  }, id === null ? 'Операция добавлена' : 'Операция обновлена');
});
$('#type').addEventListener('change', () => { updateCategoryOptions(state.categories); clearErrors(form); });
$('#cancel').addEventListener('click', () => { state.editingId = null; resetForm(state.categories); });
$('#reload').addEventListener('click', load);
$('#transactions').addEventListener('click', event => {
  const button = event.target.closest('button[data-action]'); if (!button || state.busy) return;
  const transaction = state.transactions.find(t => String(t.id) === button.dataset.id); if (!transaction) return;
  if (button.dataset.action === 'edit') {
    state.editingId = transaction.id; fillForm(transaction, state.categories);
  } else mutate(async () => {
    await api.deleteTransaction(transaction.id);
    if (state.editingId === transaction.id) { state.editingId = null; resetForm(state.categories); }
  }, 'Операция удалена');
});
$('#category-form').addEventListener('submit', event => {
  event.preventDefault(); if (state.busy || !state.ready) return;
  clearErrors(event.currentTarget);
  const name = $('#category-name').value.trim(), type = $('#category-type').value;
  if (!name) { showFieldError('category-name', 'Введите название категории.'); $('#category-name').focus(); return; }
  mutate(async () => {
    const category = await api.addCategory({ name, type });
    state.categories.push(category); syncCategories();
    updateCategoryOptions(state.categories, type === $('#type').value ? String(category.id) : $('#categoryId').value);
    $('#category-form').reset();
  }, 'Категория создана');
});
async function applyFilters() {
  if (state.busy || !state.ready) return;
  const next = Object.fromEntries(new FormData(filtersForm));
  const error = next.from && next.to && next.from > next.to ? 'Дата «с» должна быть не позже даты «по».' : '';
  $('#filter-error').textContent = error; if (error) return;
  const previous = state.filters;
  state.filters = next; state.busy = true; status('Загрузка выборки…'); render();
  try {
    await refreshTransactions();
    status(saveSettings(next) ? 'Фильтры применены' : 'Фильтры применены, но настройки не удалось сохранить.');
  } catch (error) {
    state.filters = previous;
    Object.entries(previous).forEach(([key, value]) => { filtersForm.elements[key].value = value; });
    status(error.message, true);
  } finally { state.busy = false; render(); }
}
filtersForm.addEventListener('submit', event => event.preventDefault());
filtersForm.addEventListener('change', applyFilters);
filtersForm.addEventListener('reset', event => {
  event.preventDefault();
  Object.entries(defaultFilters()).forEach(([key, value]) => { filtersForm.elements[key].value = value; });
  applyFilters();
});
Object.entries(state.filters).forEach(([key, value]) => {
  if (key !== 'category_id') filtersForm.elements[key].value = value;
});
load();
