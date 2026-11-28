import { clearErrors, showFieldError, renderCategories } from './ui.js';

const $ = selector => document.querySelector(selector);
export function updateCategoryOptions(categories, selected = '') {
  renderCategories($('#categoryId'), categories.filter(c => c.type === $('#type').value), 'Выберите категорию', selected);
}
export function resetForm(categories) {
  $('#transaction-form').reset(); clearErrors($('#transaction-form'));
  const today = new Date();
  $('#date').value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  updateCategoryOptions(categories);
  $('#form-title').textContent = 'Новая операция'; $('#save').textContent = 'Добавить'; $('#cancel').hidden = true;
}
export function fillForm(transaction, categories) {
  clearErrors($('#transaction-form'));
  $('#type').value = transaction.type;
  updateCategoryOptions(categories, String(transaction.category_id));
  $('#amount').value = transaction.amount; $('#date').value = transaction.date; $('#comment').value = transaction.comment;
  $('#form-title').textContent = 'Редактирование операции'; $('#save').textContent = 'Сохранить'; $('#cancel').hidden = false;
  $('#transaction-form').scrollIntoView({ block: 'center' }); $('#amount').focus();
}
export function readTransaction(categories) {
  const form = $('#transaction-form'); clearErrors(form);
  const amount = Number($('#amount').value), date = $('#date').value;
  const category = categories.find(c => String(c.id) === $('#categoryId').value && c.type === $('#type').value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12 || Math.abs(amount*100-Math.round(amount*100)) > 0.0001) {
    showFieldError('amount', 'Введите положительную сумму с точностью до копеек.');
  }
  if (!category) showFieldError('categoryId', 'Выберите категорию.');
  if (!date || !$('#date').validity.valid) showFieldError('date', 'Укажите дату.');
  const invalid = form.querySelector('[aria-invalid="true"]');
  if (invalid) { invalid.focus(); return null; }
  return { amount: Math.round(amount*100)/100, category_id: category.id, date, comment: $('#comment').value.trim() };
}
