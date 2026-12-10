import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SessionUser { id: string; name: string; email: string; role: 'admin' | 'member'; companyId: string; companyName: string; avatarUrl?: string | null; }
interface AuthResponse { token: string; user: SessionUser; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'outsourced.session.v1';
  private readonly apiUrl = `${environment.apiUrl.replace(/\/+$/, '')}/auth`;
  private presenceTimer: ReturnType<typeof setInterval> | null = null;
  constructor(private http: HttpClient) { if (this.token) this.presenceTimer = setInterval(() => this.pingPresence(), 30_000); }
  get token(): string | null { try { return localStorage.getItem(`${this.storageKey}.token`); } catch { return null; } }
  get user(): SessionUser | null {
    try { const value = localStorage.getItem(this.storageKey); return value ? JSON.parse(value) as SessionUser : null; }
    catch { return null; }
  }
  get isAuthenticated(): boolean { return !!this.token && !!this.user; }
  get isAdmin(): boolean { return this.user?.email?.trim().toLowerCase() === 'kavuandamanasse1@gmail.com'; }
  signIn(email: string, password: string): Observable<SessionUser> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email: email.trim().toLowerCase(), password })
      .pipe(tap(response => this.saveSession(response)), map(response => response.user));
  }
  register(payload: { name: string; email: string; password: string; companyName: string }): Observable<SessionUser> {
    const body = { ...payload, name: payload.name.trim(), email: payload.email.trim().toLowerCase(), companyName: payload.companyName.trim() };
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, body)
      .pipe(tap(response => this.saveSession(response)), map(response => response.user));
  }
  updateProfile(changes: { name?: string; avatarUrl?: string | null }): Observable<SessionUser> {
    return this.http.patch<SessionUser>(`${this.apiUrl}/profile`, changes).pipe(tap(user => this.saveUser(user)));
  }
  signOut(): void {
    if (this.presenceTimer) clearInterval(this.presenceTimer);
    this.presenceTimer = null;
    try { localStorage.removeItem(this.storageKey); localStorage.removeItem(`${this.storageKey}.token`); } catch { /* stockage indisponible */ }
  }
  private saveSession(response: AuthResponse): void {
    localStorage.setItem(`${this.storageKey}.token`, response.token);
    this.saveUser(response.user);
    this.startPresence();
  }
  private saveUser(user: SessionUser): void { localStorage.setItem(this.storageKey, JSON.stringify(user)); }
  private startPresence(): void {
    if (this.presenceTimer) clearInterval(this.presenceTimer);
    this.pingPresence();
    this.presenceTimer = setInterval(() => this.pingPresence(), 30_000);
  }
  private pingPresence(): void {
    if (this.token) this.http.post(`${this.apiUrl}/presence`, {}).subscribe({ error: () => undefined });
  }
}
