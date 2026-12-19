import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { LoginComponent } from './login.component';
import { ADMIN_THEME_STORAGE_KEY, AdminThemeService } from '../../services/admin-theme.service';

describe('LoginComponent', () => {
  beforeEach(async () => {
    window.localStorage.removeItem(ADMIN_THEME_STORAGE_KEY);
    window.localStorage.removeItem('2nomads_admin_login_theme');
    document.documentElement.removeAttribute('data-admin-theme');
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
    TestBed.inject(AdminThemeService).setTheme('light');
  });

  it('defaults to light theme and toggles between light and dark themes', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    const pageEl: HTMLElement | null = fixture.nativeElement.querySelector('.login-page');
    const toggleBtn: HTMLButtonElement | null = fixture.nativeElement.querySelector('.theme-toggle-btn');

    expect(fixture.componentInstance.theme()).toBe('light');
    expect(pageEl?.classList.contains('is-dark')).toBe(false);
    expect(toggleBtn?.textContent).toContain('Light Theme');

    toggleBtn?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.theme()).toBe('dark');
    expect(pageEl?.classList.contains('is-dark')).toBe(true);
    expect(toggleBtn?.textContent).toContain('Dark Theme');
    expect(window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY)).toBe('dark');

    toggleBtn?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.theme()).toBe('light');
    expect(pageEl?.classList.contains('is-dark')).toBe(false);
    expect(window.localStorage.getItem(ADMIN_THEME_STORAGE_KEY)).toBe('light');
  });
});
