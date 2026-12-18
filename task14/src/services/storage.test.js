import { describe, expect, it, vi } from 'vitest'
import { loadTasks, saveTasks } from './storage.js'

const key = 'bsa-todo-tasks-v1'
const tasks = [{ id: 'one', text: 'Задача', completed: false, createdAt: 123 }]
describe('localStorage', () => {
  it('загружает пустой список при первом запуске', () => {
    expect(loadTasks()).toEqual({ tasks: [], error: '' })
  })
  it('сохраняет и восстанавливает задачи', () => {
    expect(saveTasks(tasks)).toBe('')
    expect(loadTasks()).toEqual({ tasks, error: '' })
  })
  it.each(['не JSON', '{}', '[null]', JSON.stringify([...tasks, ...tasks])])('обрабатывает повреждённые данные %s', raw => {
    localStorage.setItem(key, raw)
    expect(loadTasks().tasks).toEqual([])
    expect(loadTasks().error).not.toBe('')
  })
  it('сообщает об отказе браузера сохранять данные', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded') })
    try { expect(saveTasks(tasks)).toContain('Браузер не разрешил сохранить список.') }
    finally { spy.mockRestore() }
  })
})
