import { Injectable } from '@angular/core';
import { Task, TaskFilter } from '../models/task';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private tasks: Task[] = [];
  private nextId = 1;

  get totalCount(): number {
    return this.tasks.length;
  }

  get completedCount(): number {
    return this.tasks.filter(task => task.completed).length;
  }

  get activeCount(): number {
    return this.totalCount - this.completedCount;
  }

  // Возвращаем сообщение об ошибке или пустую строку при успехе.
  addTask(text: string, completed: boolean = false): string {
    const value = text.trim();
    if (!value) return 'Введите текст задачи.';
    if (value.length > 200) return 'Текст должен быть не длиннее 200 символов.';

    this.tasks = [...this.tasks, { id: this.nextId++, text: value, completed }];
    return '';
  }

  toggleTask(id: number): void {
    this.tasks = this.tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task);
  }

  deleteTask(id: number): void {
    this.tasks = this.tasks.filter(task => task.id !== id);
  }

  getTasks(filter: TaskFilter): readonly Task[] {
    if (filter === 'active') return this.tasks.filter(task => !task.completed);
    if (filter === 'completed') return this.tasks.filter(task => task.completed);
    return [...this.tasks];
  }
}
