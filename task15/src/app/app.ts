import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskFilter } from './models/task';
import { TodoService } from './services/todo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  newTask = '';
  initiallyCompleted = false;
  filter: TaskFilter = 'all';
  error = '';

  // Angular создаёт сервис и передаёт его в конструктор: это DI.
  constructor(public readonly todoService: TodoService) {}

  get visibleTasks(): readonly Task[] {
    return this.todoService.getTasks(this.filter);
  }

  addTask(): void {
    this.error = this.todoService.addTask(this.newTask, this.initiallyCompleted);
    if (this.error) return;
    this.newTask = '';
    this.initiallyCompleted = false;
  }

  toggleTask(id: number): void {
    this.todoService.toggleTask(id);
  }

  deleteTask(id: number): void {
    this.todoService.deleteTask(id);
  }

  setFilter(filter: TaskFilter): void {
    this.filter = filter;
  }

  // Сохраняет DOM строки, даже когда геттер возвращает новый массив.
  trackById(index: number, task: Task): number {
    return task.id;
  }
}
