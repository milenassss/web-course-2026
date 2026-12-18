import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);
  });

  it('starts with an empty list and zero counters', () => {
    expect(service.getTasks('all')).toEqual([]);
    expect(service.totalCount).toBe(0);
    expect(service.activeCount).toBe(0);
    expect(service.completedCount).toBe(0);
  });

  it('adds trimmed text and the selected status', () => {
    expect(service.addTask('  Learn Angular  ', true)).toBe('');
    expect(service.getTasks('all')[0]).toEqual({ id: 1, text: 'Learn Angular', completed: true });
    expect(service.completedCount).toBe(1);
  });

  it('rejects empty text and text longer than 200 characters', () => {
    expect(service.addTask('   ')).not.toBe('');
    expect(service.addTask('a'.repeat(201))).not.toBe('');
    expect(service.totalCount).toBe(0);
    expect(service.addTask('a'.repeat(200))).toBe('');
  });

  it('assigns unique ids even after deleting a task', () => {
    service.addTask('One');
    service.deleteTask(1);
    service.addTask('Two');
    expect(service.getTasks('all')[0].id).toBe(2);
  });

  it('toggles a task and updates counters', () => {
    service.addTask('One');
    service.toggleTask(1);
    expect(service.getTasks('all')[0].completed).toBeTrue();
    expect(service.activeCount).toBe(0);
    service.toggleTask(1);
    expect(service.activeCount).toBe(1);
  });

  it('filters without removing tasks', () => {
    service.addTask('One');
    service.addTask('Two', true);
    expect(service.getTasks('active').map(task => task.text)).toEqual(['One']);
    expect(service.getTasks('completed').map(task => task.text)).toEqual(['Two']);
    expect(service.totalCount).toBe(2);
  });

  it('deletes only the chosen task', () => {
    service.addTask('One');
    service.addTask('Two', true);
    service.deleteTask(1);
    expect(service.getTasks('all').map(task => task.text)).toEqual(['Two']);
    expect(service.totalCount).toBe(1);
  });

  it('ignores unknown ids without changing other tasks', () => {
    service.addTask('One');
    service.toggleTask(999);
    service.deleteTask(999);
    expect(service.getTasks('all')[0].completed).toBeFalse();
    expect(service.totalCount).toBe(1);
  });
});
