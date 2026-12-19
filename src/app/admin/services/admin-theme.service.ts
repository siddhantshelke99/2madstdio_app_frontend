import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type AdminTheme = 'light' | 'dark';

export const ADMIN_THEME_STORAGE_KEY = '2nomads_admin_theme';
const LEGACY_LOGIN_THEME_KEY = '2nomads_admin_login_theme';

@Injectable({
  providedIn: 'root',
})
export class AdminThemeService {
  private platformId = inject(PLATFORM_ID);

  readonly theme = signal<AdminTheme>('light');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved =
        window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_LOGIN_THEME_KEY);
      const initial: AdminTheme = saved === 'dark' ? 'dark' : 'light';
      this.applyTheme(initial, false);
    }
  }

  toggleTheme(): void {
    const next: AdminTheme = this.theme() === 'light' ? 'dark' : 'light';
    this.applyTheme(next, true);
  }

  setTheme(next: AdminTheme): void {
    this.applyTheme(next, true);
  }

  private applyTheme(next: AdminTheme, persist: boolean): void {
    this.theme.set(next);
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.setAttribute('data-admin-theme', next);
      if (persist) {
        window.localStorage.setItem(ADMIN_THEME_STORAGE_KEY, next);
      }
    }
  }
}
