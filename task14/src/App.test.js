import { createElement as h } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

describe('App — взаимодействие компонентов', () => {
  it('добавляет, переключает, фильтрует и удаляет задачу', async () => {
    const user = userEvent.setup()
    render(h(App))
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), 'Сдать лабораторную{Enter}')
    await user.click(screen.getByRole('checkbox', { name: 'Сдать лабораторную' }))
    await user.click(screen.getByRole('button', { name: 'Активные', exact: true }))
    expect(screen.queryByText('Сдать лабораторную', { exact: true })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Завершённые', exact: true }))
    expect(screen.getByText('Сдать лабораторную', { exact: true })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    await waitFor(() => expect(JSON.parse(localStorage.getItem('bsa-todo-tasks-v1'))).toEqual([]))
  })
  it('восстанавливает сохранённую задачу и применяет поиск и сортировку', async () => {
    const user = userEvent.setup()
    localStorage.setItem('bsa-todo-tasks-v1', JSON.stringify([
      { id: '1', text: 'Яблоко', completed: false, createdAt: 100 },
      { id: '2', text: 'Арбуз', completed: true, createdAt: 200 },
    ]))
    render(h(App))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Сортировка' }), 'alphabet')
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Арбуз')
    await user.type(screen.getByRole('searchbox'), 'ЯБЛ')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('listitem')).toHaveTextContent('Яблоко')
  })
})
