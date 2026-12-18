import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { TodoService } from './services/todo.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('gets the shared service through constructor DI', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.todoService).toBe(TestBed.inject(TodoService));
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Всё по плану');
  });

  it('uses ngModel in both directions and adds tasks through ngSubmit', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#new-task') as HTMLInputElement;
    input.value = 'Learn Angular';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.newTask).toBe('Learn Angular');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(input.value).toBe('');
    expect(fixture.nativeElement.querySelectorAll('.todo-item').length).toBe(1);
  });

  it('renders every task with ngFor and handles toggle and delete', () => {
    const fixture = TestBed.createComponent(App);
    const service = TestBed.inject(TodoService);
    service.addTask('One');
    service.addTask('Two');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.todo-item').length).toBe(2);
    const checkbox = fixture.nativeElement.querySelector('.todo-item input') as HTMLInputElement;
    checkbox.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(service.completedCount).toBe(1);
    (fixture.nativeElement.querySelector('.delete') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(service.totalCount).toBe(1);
  });

  it('shows and hides the empty state through ngIf', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.empty')).not.toBeNull();
    TestBed.inject(TodoService).addTask('One');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.empty')).toBeNull();
  });

  it('filters tasks without changing the total and restores all tasks', () => {
    const fixture = TestBed.createComponent(App);
    const service = TestBed.inject(TodoService);
    service.addTask('One'); service.addTask('Two', true);
    fixture.componentInstance.setFilter('active');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.todo-item').length).toBe(1);
    expect(service.totalCount).toBe(2);
    fixture.componentInstance.setFilter('all');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.todo-item').length).toBe(2);
  });

  it('shows validation errors and preserves invalid input', () => {
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.newTask = '   ';
    fixture.componentInstance.addTask();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Введите текст');
    expect(fixture.componentInstance.newTask).toBe('   ');
    expect(TestBed.inject(TodoService).totalCount).toBe(0);
  });
});
