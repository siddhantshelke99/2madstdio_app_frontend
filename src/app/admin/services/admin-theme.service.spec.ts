import { TestBed } from '@angular/core/testing';
import { ADMIN_THEME_STORAGE_KEY, AdminThemeService } from './admin-theme.service';

describe('AdminThemeService', () => {
  beforeEach(() => {
    window.localStorage.removeItem(ADMIN_THEME_STORAGE_KEY);
    window.localStorage.removeItem('2nomads_admin_login_theme');
    document.documentElement.removeAttribute('data-admin-theme');
    TestBed.configureTestingModule({});
  });

  it('defaults to light theme across the admin console and persists toggles', () => {
    const service = TestBed.inject(AdminThemeService);

    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-admin-theme')).toBe('light');

    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-admin-theme')).toBe('dark');
    expect(window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY)).toBe('dark');

    service.toggleTheme();
    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-admin-theme')).toBe('light');
    expect(window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY)).toBe('light');
  });
});
