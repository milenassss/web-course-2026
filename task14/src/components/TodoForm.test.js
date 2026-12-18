import { createElement as h } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoForm from './TodoForm.jsx'

describe('TodoForm', () => {
  it('содержит поле, кнопку и выбор начального статуса', () => {
    render(h(TodoForm, { onAdd: vi.fn() }))
    expect(screen.getByRole('textbox', { name: 'Что нужно сделать?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Уже выполнена' })).not.toBeChecked()
  })
  it('передаёт обрезанный текст и статус, затем сбрасывает форму', async () => {
    const user = userEvent.setup(), onAdd = vi.fn()
    render(h(TodoForm, { onAdd }))
    await user.type(screen.getByRole('textbox'), '  Сделать лабу  ')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Добавить' }))
    expect(onAdd).toHaveBeenCalledExactlyOnceWith('Сделать лабу', true)
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })
  it('добавляет задачу по Enter', async () => {
    const user = userEvent.setup(), onAdd = vi.fn()
    render(h(TodoForm, { onAdd }))
    await user.type(screen.getByRole('textbox'), 'Повторить React{Enter}')
    expect(onAdd).toHaveBeenCalledExactlyOnceWith('Повторить React', false)
  })
  it('не вызывает onAdd для пробелов, показывает и снимает ошибку', async () => {
    const user = userEvent.setup(), onAdd = vi.fn()
    render(h(TodoForm, { onAdd }))
    await user.type(screen.getByRole('textbox'), '   ')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))
    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Введите текст задачи.')
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
    await user.type(screen.getByRole('textbox'), 'Задача')
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'false')
  })
})
