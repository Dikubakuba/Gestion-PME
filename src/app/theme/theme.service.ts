import { Injectable } from '@angular/core';

export type AppTheme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private currentTheme: AppTheme = 'light';

  constructor() {
    let savedTheme: string | null = null;
    try {
      savedTheme = localStorage.getItem('gestion-pme-theme');
    } catch {
      // Keep the default theme when browser storage is unavailable.
    }
    this.applyTheme(savedTheme === 'dark' ? 'dark' : 'light', false);
  }

  get theme(): AppTheme {
    return this.currentTheme;
  }

  get isDark(): boolean {
    return this.currentTheme === 'dark';
  }

  setTheme(theme: AppTheme): void {
    this.applyTheme(theme, true);
  }

  private applyTheme(theme: AppTheme, persist: boolean): void {
    this.currentTheme = theme;
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;

    if (persist) {
      try {
        localStorage.setItem('gestion-pme-theme', theme);
      } catch {
        // The selected theme remains active for this session.
      }
    }
  }
}
