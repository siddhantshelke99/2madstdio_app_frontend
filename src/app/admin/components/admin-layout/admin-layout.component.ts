import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AdminThemeService } from '../../services/admin-theme.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-shell flex flex-col lg:flex-row font-['Neurial_Grotesk',sans-serif]">

      <!-- DESKTOP STICKY SIDEBAR -->
      <aside class="admin-sidebar hidden lg:flex flex-col w-64 shrink-0 select-none sticky top-0 h-screen z-30">

        <!-- Brand Header -->
        <div class="sidebar-brand">
          <div class="brand-mark">
            <span class="text-[#ff4d1c]">2</span>N
          </div>
          <div>
            <div class="brand-title">
              2NOMADS
            </div>
            <div class="text-[9px] font-mono uppercase tracking-[0.2em] text-[#ff4d1c] -mt-0.5 font-bold">
              Studio &amp; Academy Admin
            </div>
          </div>
        </div>

        <!-- Navigation Links -->
        <nav class="sidebar-nav">

          <a
            routerLink="/admin/dashboard"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span>Dashboard</span>
          </a>

          <a
            routerLink="/admin/students"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>Students</span>
          </a>

          <a
            routerLink="/admin/courses"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>Courses</span>
          </a>

          <a
            routerLink="/admin/inquiries"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span>Inquiries</span>
          </a>

          <a
            routerLink="/admin/logs"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Audit &amp; Logs</span>
          </a>

          <a
            routerLink="/admin/whatsapp"
            routerLinkActive="active-nav"
            class="nav-link">
            <svg class="w-4 h-4 shrink-0 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
            </svg>
            <span>WhatsApp Studio</span>
          </a>

        </nav>

        <!-- Admin Profile Footer -->
        <div class="sidebar-footer">
          <button
            type="button"
            (click)="toggleTheme()"
            class="theme-switch-btn"
            [title]="theme() === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'">
            @if (theme() === 'light') {
              <svg class="w-3.5 h-3.5 text-[#ff4d1c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
              </svg>
              <span>Light Theme</span>
            } @else {
              <svg class="w-3.5 h-3.5 text-[#ff4d1c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
              </svg>
              <span>Dark Theme</span>
            }
            <span class="theme-switch-hint">Switch</span>
          </button>

          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="overflow-hidden min-w-0">
              <div class="footer-user-name truncate">
                {{ user()?.name || 'Administrator' }}
              </div>
              <div class="footer-user-email truncate font-mono">
                {{ user()?.email || 'dkoren@2nomadstudio.com' }}
              </div>
            </div>
            <span class="sidebar-role-badge">
              {{ user()?.role || 'admin' }}
            </span>
          </div>

          <div class="sidebar-footer-links">
            <a
              routerLink="/"
              target="_blank"
              class="footer-site-link">
              <span>View Site</span> &rarr;
            </a>
            <button
              (click)="onLogout()"
              class="footer-logout-btn">
              Log out
            </button>
          </div>
        </div>

      </aside>

      <!-- MOBILE TOPBAR -->
      <div class="admin-mobile-bar lg:hidden sticky top-0 z-40 px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            (click)="toggleMobileMenu()"
            class="mobile-menu-btn p-2 rounded-lg">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div class="flex items-center gap-2">
            <div class="brand-mark-sm">
              <span class="text-[#ff4d1c]">2</span>N
            </div>
            <span class="brand-title text-sm tracking-wider">
              2NOMADS Admin
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="toggleTheme()"
            class="mobile-theme-btn"
            [title]="theme() === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'">
            {{ theme() === 'light' ? '☀ Light' : '☾ Dark' }}
          </button>
          <button
            (click)="onLogout()"
            class="mobile-logout-btn">
            Logout
          </button>
        </div>
      </div>

      <!-- Mobile Nav Drawer -->
      @if (isMobileMenuOpen()) {
        <div class="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fadeIn" (click)="closeMobileMenu()">
          <div class="admin-sidebar w-64 h-full p-4 flex flex-col justify-between" (click)="$event.stopPropagation()">
            <div class="space-y-4">
              <div class="mobile-drawer-head flex items-center justify-between pb-3">
                <div class="brand-title text-base">2NOMADS Admin</div>
                <button (click)="closeMobileMenu()" class="mobile-close-btn p-1.5">
                  ✕
                </button>
              </div>

              <nav class="space-y-1 text-xs">
                <a routerLink="/admin/dashboard" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  Dashboard
                </a>
                <a routerLink="/admin/students" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  Students
                </a>
                <a routerLink="/admin/courses" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  Courses
                </a>
                <a routerLink="/admin/inquiries" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  Inquiries
                </a>
                <a routerLink="/admin/logs" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  Audit &amp; Logs
                </a>
                <a routerLink="/admin/whatsapp" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  WhatsApp Studio
                </a>
              </nav>
            </div>

            <div class="mobile-drawer-foot pt-4">
              <a routerLink="/" (click)="closeMobileMenu()" class="footer-site-link block mb-3">
                &larr; Return to Website
              </a>
              <button (click)="onLogout()" class="mobile-drawer-logout w-full py-2 rounded text-xs font-bold uppercase">
                Log Out
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MAIN CONTENT OUTLET CONTAINER -->
      <div class="flex-1 min-w-0 flex flex-col min-h-screen">
        <main class="admin-main flex-1 w-full overflow-y-auto">
          <router-outlet></router-outlet>
        </main>
      </div>

    </div>
  `,
  styles: [`
    .admin-shell {
      min-height: 100vh;
      background: var(--adm-bg);
      color: var(--adm-text);
      transition: background 0.2s ease, color 0.2s ease;
    }
    .admin-sidebar {
      background: var(--adm-sidebar-bg);
      border-right: 1px solid var(--adm-border);
    }
    .admin-main {
      background: var(--adm-bg);
    }
    .admin-mobile-bar {
      background: var(--adm-sidebar-bg);
      border-bottom: 1px solid var(--adm-border);
    }
    .sidebar-brand {
      height: 80px;
      display: flex;
      align-items: center;
      padding: 0 20px;
      border-bottom: 1px solid var(--adm-border);
      gap: 12px;
    }
    .brand-mark {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: var(--adm-text-strong);
      font-size: 16px;
    }
    .brand-mark-sm {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: var(--adm-text-strong);
      font-size: 12px;
    }
    .brand-title {
      font-weight: 700;
      font-size: 16px;
      color: var(--adm-text-strong);
      letter-spacing: 0.02em;
    }
    .sidebar-nav {
      flex: 1;
      padding: 20px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow-y: auto;
    }
    .sidebar-footer {
      padding: 14px 16px 16px;
      border-top: 1px solid var(--adm-border);
      background: var(--adm-sidebar-footer-bg);
    }
    .theme-switch-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      margin-bottom: 12px;
      border-radius: 8px;
      background: var(--adm-card-bg);
      border: 1px solid var(--adm-border-strong);
      color: var(--adm-text-strong);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s;
    }
    .theme-switch-btn:hover {
      border-color: #ff4d1c;
      background: var(--adm-surface);
    }
    .theme-switch-hint {
      margin-left: auto;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--adm-text-muted);
    }
    .footer-user-name {
      font-size: 12px;
      font-weight: 700;
      color: var(--adm-text-strong);
    }
    .footer-user-email {
      font-size: 10px;
      color: var(--adm-text-muted);
    }
    .sidebar-role-badge {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9px;
      padding: 3px 7px;
      border-radius: 5px;
      background: var(--adm-orange-bg);
      color: #ff4d1c;
      border: 1px solid var(--adm-orange-border);
      text-transform: uppercase;
      font-weight: 700;
      flex-shrink: 0;
    }
    .sidebar-footer-links {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      margin-top: 10px;
      border-top: 1px solid var(--adm-border);
    }
    .footer-site-link {
      font-size: 11px;
      color: var(--adm-text-muted);
      font-weight: 600;
      text-decoration: none;
      transition: color 0.2s;
    }
    .footer-site-link:hover {
      color: #ff4d1c;
    }
    .footer-logout-btn {
      font-size: 11px;
      color: var(--adm-red-text);
      font-weight: 600;
      background: none;
      border: none;
      cursor: pointer;
    }
    .footer-logout-btn:hover {
      text-decoration: underline;
    }
    .mobile-menu-btn,
    .mobile-close-btn {
      color: var(--adm-text-muted);
    }
    .mobile-menu-btn:hover,
    .mobile-close-btn:hover {
      color: var(--adm-text-strong);
      background: var(--adm-surface);
    }
    .mobile-theme-btn {
      font-size: 11px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 9999px;
      border: 1px solid var(--adm-border-strong);
      background: var(--adm-surface);
      color: var(--adm-text-strong);
      cursor: pointer;
    }
    .mobile-logout-btn {
      font-size: 11px;
      font-family: 'JetBrains Mono', monospace;
      color: var(--adm-red-text);
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px solid var(--adm-red-border);
      background: var(--adm-red-bg);
    }
    .mobile-drawer-head {
      border-bottom: 1px solid var(--adm-border);
    }
    .mobile-drawer-foot {
      border-top: 1px solid var(--adm-border);
    }
    .mobile-drawer-logout {
      background: var(--adm-red-bg);
      color: var(--adm-red-text);
      border: 1px solid var(--adm-red-border);
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--adm-text-muted);
      transition: all 0.2s ease;
      text-decoration: none;
    }
    .nav-link:hover {
      color: var(--adm-text-strong);
      background: var(--adm-surface);
    }
    .active-nav {
      background: #ff4d1c !important;
      color: #ffffff !important;
      box-shadow: 0 4px 16px rgba(255, 77, 28, 0.3);
    }
  `],
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private themeService = inject(AdminThemeService);

  user = this.authService.currentUser;
  theme = this.themeService.theme;
  isMobileMenuOpen = signal(false);

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.authService.logout();
  }
}
