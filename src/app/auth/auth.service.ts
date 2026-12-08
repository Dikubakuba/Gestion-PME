import { Injectable } from '@angular/core';

export interface SessionUser {
  name: string;
  email: string;
  role: string;
  company: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'outsourced.session.v1';
  private readonly demoEmail = 'amina@outsourced.cd';
  private readonly demoPassword = 'Demo2026!';

  get user(): SessionUser | null {
    try {
      const value = localStorage.getItem(this.storageKey);
      return value ? JSON.parse(value) as SessionUser : null;
    } catch {
      return null;
    }
  }

  get isAuthenticated(): boolean { return this.user !== null; }

  signIn(email: string, password: string): boolean {
    if (email.trim().toLocaleLowerCase() !== this.demoEmail || password !== this.demoPassword) return false;
    const user: SessionUser = { name: 'Amina Mukendi', email: this.demoEmail, role: 'Administratrice', company: 'OUTSOURCED' };
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(user));
      return true;
    } catch {
      return false;
    }
  }

  signOut(): void {
    try { localStorage.removeItem(this.storageKey); } catch { /* stockage indisponible */ }
  }
}
