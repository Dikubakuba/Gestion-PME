import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'completed' | 'cancelled';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';
export interface Project {
  _id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  team: string;
  budget: number;
  currency: 'USD' | 'CDF';
  progress: number;
  startDate?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}
export interface Task {
  _id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  dueDate?: string;
  assignedTo?: string | null;
}
export interface FinanceOperation {
  _id: string;
  label: string;
  category: string;
  type: 'income' | 'expense';
  amount: number;
  date: string;
}
export type FinanceOperationInput = Pick<FinanceOperation, 'label' | 'category' | 'type' | 'amount'> & Partial<Pick<FinanceOperation, 'date'>>;
export type ProjectInput = Pick<Project, 'title' | 'description' | 'status' | 'priority' | 'team' | 'budget' | 'currency' | 'progress'> & Partial<Pick<Project, 'startDate' | 'dueDate'>>;
export type TaskInput = Pick<Task, 'title' | 'description' | 'status'> & Partial<Pick<Task, 'dueDate'>>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  health(): Observable<{ status: string; database: string }> {
    return this.http.get<{ status: string; database: string }>(`${this.baseUrl}/health`);
  }
  listProjects(): Observable<Project[]> { return this.http.get<Project[]>(`${this.baseUrl}/projects`); }
  createProject(input: ProjectInput): Observable<Project> { return this.http.post<Project>(`${this.baseUrl}/projects`, input); }
  updateProject(id: string, input: Partial<ProjectInput>): Observable<Project> { return this.http.patch<Project>(`${this.baseUrl}/projects/${encodeURIComponent(id)}`, input); }
  deleteProject(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/projects/${encodeURIComponent(id)}`); }
  listTasks(projectId: string): Observable<Task[]> { return this.http.get<Task[]>(`${this.baseUrl}/projects/${encodeURIComponent(projectId)}/tasks`); }
  createTask(projectId: string, input: TaskInput): Observable<Task> { return this.http.post<Task>(`${this.baseUrl}/projects/${encodeURIComponent(projectId)}/tasks`, input); }
  updateTask(id: string, input: Partial<TaskInput>): Observable<Task> { return this.http.patch<Task>(`${this.baseUrl}/tasks/${encodeURIComponent(id)}`, input); }
  deleteTask(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/tasks/${encodeURIComponent(id)}`); }
  listFinanceOperations(): Observable<FinanceOperation[]> { return this.http.get<FinanceOperation[]>(`${this.baseUrl}/finance`); }
  createFinanceOperation(input: FinanceOperationInput): Observable<FinanceOperation> { return this.http.post<FinanceOperation>(`${this.baseUrl}/finance`, input); }
  deleteFinanceOperation(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/finance/${encodeURIComponent(id)}`); }
}
