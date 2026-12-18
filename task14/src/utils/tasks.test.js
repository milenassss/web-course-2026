import { describe, expect, it } from 'vitest'
import { selectTasks, summarizeTasks, validateText } from './tasks.js'

const tasks = [
  { id: 'a', text: 'Яблоко', completed: false, createdAt: 100 },
  { id: 'b', text: 'Банан', completed: true, createdAt: 300 },
  { id: 'c', text: 'Арбуз', completed: false, createdAt: 200 },
]
const filters = { status: 'all', query: '', sort: 'newest' }
const ids = result => result.map(task => task.id)

describe('selectTasks — фильтры и сортировки', () => {
  it('показывает только активные задачи', () => {
    expect(ids(selectTasks(tasks, { ...filters, status: 'active' }))).toEqual(['c', 'a'])
  })
  it('показывает только завершённые', () => {
    expect(ids(selectTasks(tasks, { ...filters, status: 'completed' }))).toEqual(['b'])
  })
  it('ищет подстроку без учёта регистра и пробелов по краям', () => {
    expect(ids(selectTasks(tasks, { ...filters, query: '  ЯБЛ  ' }))).toEqual(['a'])
  })
  it('совмещает поиск и фильтр статуса', () => {
    expect(selectTasks(tasks, { ...filters, status: 'active', query: 'Банан' })).toEqual([])
  })
  it('возвращает пустой массив при отсутствии совпадений', () => {
    expect(selectTasks(tasks, { ...filters, query: 'Несуществующий текст' })).toEqual([])
  })
  it('обрабатывает пустой список', () => {
    expect(selectTasks([], filters)).toEqual([])
  })
  it('сортирует сначала новые и сначала старые', () => {
    expect(ids(selectTasks(tasks, filters))).toEqual(['b', 'c', 'a'])
    expect(ids(selectTasks(tasks, { ...filters, sort: 'oldest' }))).toEqual(['a', 'c', 'b'])
  })
  it('сортирует кириллицу по алфавиту', () => {
    expect(ids(selectTasks(tasks, { ...filters, sort: 'alphabet' }))).toEqual(['c', 'b', 'a'])
  })
  it('сортирует латиницу без учёта регистра', () => {
    const items = ['Orange', 'apple', 'Banana'].map((text, index) => ({ text, id: index }))
    expect(selectTasks(items, { ...filters, sort: 'alphabet' }).map(task => task.text))
      .toEqual(['apple', 'Banana', 'Orange'])
  })
  it('не мутирует исходный массив и объекты', () => {
    const source = Object.freeze(tasks.map(task => Object.freeze({ ...task })))
    const snapshot = JSON.stringify(source)
    const result = selectTasks(source, { ...filters, sort: 'alphabet' })
    expect(result).not.toBe(source)
    expect(JSON.stringify(source)).toBe(snapshot)
    expect(result[0]).toBe(source[2])
  })
  it('для неизвестных настроек использует все задачи и сначала новые', () => {
    expect(ids(selectTasks(tasks, { ...filters, status: 'unknown', sort: 'unknown' }))).toEqual(['b', 'c', 'a'])
  })
})

describe('summarizeTasks', () => {
  it('подсчитывает всего, активные и завершённые', () => {
    expect(summarizeTasks(tasks)).toEqual({ total: 3, active: 2, completed: 1 })
  })
  it('показывает нули для пустого списка', () => {
    expect(summarizeTasks([])).toEqual({ total: 0, active: 0, completed: 0 })
  })
})

describe('validateText', () => {
  it('принимает обычный текст', () => expect(validateText('Сделать лабораторную')).toBe(''))
  it.each(['', '   '])('отклоняет пустой ввод %j', text => {
    expect(validateText(text)).toBe('Введите текст задачи.')
  })
  it('принимает ровно 200 символов', () => expect(validateText('а'.repeat(200))).toBe(''))
  it('отклоняет 201 символ', () => expect(validateText('а'.repeat(201))).toBe('Не больше 200 символов.'))
})
