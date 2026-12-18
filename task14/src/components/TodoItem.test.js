import { createElement as h } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoItem from './TodoItem.jsx'

const task = { id: 'task-42', text: 'Изучить тесты', completed: false, createdAt: 1700000000000 }
function show(overrides = {}) {
  const props = { task, onToggle: vi.fn(), onDelete: vi.fn(), onEdit: vi.fn(), ...overrides }
  render(h('ul', null, h(TodoItem, props)))
  return props
}
describe('TodoItem', () => {
  it('при удалении передаёт правильный id', async () => {
    const user = userEvent.setup(), { onDelete } = show()
    await user.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(onDelete).toHaveBeenCalledExactlyOnceWith('task-42')
  })
  it('при переключении чекбокса передаёт правильный id', async () => {
    const user = userEvent.setup(), { onToggle } = show()
    await user.click(screen.getByRole('checkbox', { name: task.text }))
    expect(onToggle).toHaveBeenCalledExactlyOnceWith(task.id)
  })
  it('отображает выполненную задачу', () => {
    show({ task: { ...task, completed: true } })
    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByRole('listitem')).toHaveClass('completed')
  })
  it('сохраняет отредактированный текст через callback', async () => {
    const user = userEvent.setup(), { onEdit } = show()
    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    await user.clear(screen.getByRole('textbox'))
    await user.type(screen.getByRole('textbox'), '  Написать тесты  ')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))
    expect(onEdit).toHaveBeenCalledExactlyOnceWith(task.id, 'Написать тесты')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
  it('не сохраняет пустой черновик', async () => {
    const user = userEvent.setup(), { onEdit } = show()
    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    await user.clear(screen.getByRole('textbox'))
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Введите текст задачи.')
    expect(onEdit).not.toHaveBeenCalled()
  })
  it('отменяет правку без изменения задачи', async () => {
    const user = userEvent.setup(), { onEdit } = show()
    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    await user.type(screen.getByRole('textbox'), ' черновик')
    await user.click(screen.getByRole('button', { name: 'Отмена' }))
    expect(screen.getByText(task.text)).toBeInTheDocument()
    expect(onEdit).not.toHaveBeenCalled()
  })
})
