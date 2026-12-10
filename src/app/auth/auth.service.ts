import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  companyId: string;
  companyName: string;
}

interface AuthResponse { token: string; user: SessionUser; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'outsourced.session.v1';
  private readonly apiUrl = `${environment.apiUrl.replace(/\/+$/, '')}/auth`;

  constructor(private http: HttpClient) {}

  get token(): string | null {
    try { return localStorage.getItem(`${this.storageKey}.token`); } catch { return null; }
  }

  get user(): SessionUser | null {
    try {
      const value = localStorage.getItem(this.storageKey);
      return value ? JSON.parse(value) as SessionUser : null;
    } catch { return null; }
  }

  get isAuthenticated(): boolean { return !!this.token && !!this.user; }

  signIn(email: string, password: string): Observable<SessionUser> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email: email.trim().toLowerCase(), password,
    }).pipe(tap(response => this.saveSession(response)), map(response => response.user));
  }

  register(payload: { name: string; email: string; password: string; companyName: string }): Observable<SessionUser> {
    const normalized = {
      ...payload,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      companyName: payload.companyName.trim(),
    };
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, normalized)
      .pipe(tap(response => this.saveSession(response)), map(response => response.user));
  }

  signOut(): void {
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(`${this.storageKey}.token`);
    } catch { /* stockage indisponible */ }
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(this.storageKey, JSON.stringify(response.user));
    localStorage.setItem(`${this.storageKey}.token`, response.token);
  }
}