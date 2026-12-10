import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'completed' | 'cancelled';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';
export interface Project { id: string; title: string; description: string; status: ProjectStatus; priority: ProjectPriority; team: string; budget: number; currency: 'USD' | 'CDF'; progress: number; startDate?: string; dueDate?: string; createdAt: string; updatedAt: string; }
export interface Task { id: string; projectId: string; title: string; description: string; status: 'todo' | 'in_progress' | 'done'; dueDate?: string; assignedTo?: string | null; }
export interface FinanceOperation { id: string; label: string; category: string; type: 'income' | 'expense'; amount: number; date: string; }
export interface WorkspaceMember { id: string; name: string; role: string; companyName: string; avatarUrl: string | null; isOnline: boolean; }
export interface ActivityPost { id: string; text: string; imageUrl?: string | null; authorId: string; createdAt: string; author: WorkspaceMember | null; }
export interface Conversation { id: string; type: 'direct' | 'group'; name?: string; title: string; participants: string[]; members: WorkspaceMember[]; lastMessage: string; lastMessageAt: string; updatedAt: string; }
export interface ChatMessage { id: string; conversationId: string; senderId: string; text: string; createdAt: string; sender: Pick<WorkspaceMember, 'id' | 'name' | 'avatarUrl'> | null; }
export interface AdminUser { id: string; name: string; email: string; role: 'admin' | 'member'; companyName?: string; avatarUrl: string | null; lastSeen: string | null; }
export type AdminCollection = 'projects' | 'tasks' | 'financeOperations' | 'activityPosts';
export type FinanceOperationInput = Pick<FinanceOperation, 'label' | 'category' | 'type' | 'amount'> & Partial<Pick<FinanceOperation, 'date'>>;
export type ProjectInput = Pick<Project, 'title' | 'description' | 'status' | 'priority' | 'team' | 'budget' | 'currency' | 'progress'> & Partial<Pick<Project, 'startDate' | 'dueDate'>>;
export type TaskInput = Pick<Task, 'title' | 'description' | 'status'> & Partial<Pick<Task, 'dueDate'>>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiUrl.replace(/\/+$/, '');
  constructor(private http: HttpClient) {}
  health(): Observable<{ status: string; database: string }> { return this.http.get<{ status: string; database: string }>(`${this.baseUrl}/health`); }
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
  listUsers(): Observable<WorkspaceMember[]> { return this.http.get<WorkspaceMember[]>(`${this.baseUrl}/users`); }
  listActivity(): Observable<ActivityPost[]> { return this.http.get<ActivityPost[]>(`${this.baseUrl}/activity`); }
  publishActivity(text: string, imageUrl?: string | null): Observable<ActivityPost> { return this.http.post<ActivityPost>(`${this.baseUrl}/activity`, { text, imageUrl }); }
  deleteActivity(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/activity/${encodeURIComponent(id)}`); }
  listConversations(): Observable<Conversation[]> { return this.http.get<Conversation[]>(`${this.baseUrl}/conversations`); }
  startDirectConversation(userId: string): Observable<Conversation> { return this.http.post<Conversation>(`${this.baseUrl}/conversations/direct`, { userId }); }
  createGroupConversation(name: string, userIds: string[]): Observable<Conversation> { return this.http.post<Conversation>(`${this.baseUrl}/conversations/group`, { name, userIds }); }
  listMessages(id: string, after?: string): Observable<ChatMessage[]> {
    let params = new HttpParams();
    if (after) params = params.set('after', after);
    return this.http.get<ChatMessage[]>(`${this.baseUrl}/conversations/${encodeURIComponent(id)}/messages`, { params });
  }
  sendMessage(id: string, text: string): Observable<ChatMessage> { return this.http.post<ChatMessage>(`${this.baseUrl}/conversations/${encodeURIComponent(id)}/messages`, { text }); }
  adminOverview(): Observable<Record<string, number>> { return this.http.get<Record<string, number>>(`${this.baseUrl}/admin/overview`); }
  adminUsers(): Observable<AdminUser[]> { return this.http.get<AdminUser[]>(`${this.baseUrl}/admin/users`); }
  createAdminUser(input: { name: string; email: string; password: string }): Observable<AdminUser> { return this.http.post<AdminUser>(`${this.baseUrl}/admin/users`, input); }
  deleteAdminUser(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/admin/users/${encodeURIComponent(id)}`); }
  setUserRole(id: string, role: AdminUser['role']): Observable<AdminUser> { return this.http.patch<AdminUser>(`${this.baseUrl}/admin/users/${encodeURIComponent(id)}/role`, { role }); }
  adminData(collection: AdminCollection): Observable<Record<string, unknown>[]> { return this.http.get<Record<string, unknown>[]>(`${this.baseUrl}/admin/data/${collection}`); }
  updateAdminRecord(collection: AdminCollection, id: string, changes: Record<string, unknown>): Observable<Record<string, unknown>> { return this.http.patch<Record<string, unknown>>(`${this.baseUrl}/admin/data/${collection}/${encodeURIComponent(id)}`, changes); }
  deleteAdminRecord(collection: AdminCollection, id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/admin/data/${collection}/${encodeURIComponent(id)}`); }
}
