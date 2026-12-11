import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-[#070708] text-[#f5f5f7] flex flex-col lg:flex-row font-['Neurial_Grotesk',sans-serif]">

      <!-- DESKTOP STICKY SIDEBAR -->
      <aside class="hidden lg:flex flex-col w-64 shrink-0 bg-[#0b0c0f] border-r border-[#1a1c24] select-none sticky top-0 h-screen z-30">
        
        <!-- Brand Header -->
        <div class="sidebar-brand">
          <div class="w-9 h-9 rounded-lg bg-[#14151a] border border-[#272935] flex items-center justify-center font-bold text-white text-base shadow-sm">
            <span class="text-[#ff4d1c]">2</span>N
          </div>
          <div>
            <div class="font-bold text-base text-white tracking-wide">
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
            <span>Comms Logs</span>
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
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="overflow-hidden min-w-0">
              <div class="text-xs font-bold text-white truncate">
                {{ user()?.name || 'Administrator' }}
              </div>
              <div class="text-[10px] text-[#71737e] truncate font-mono">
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
              class="text-[11px] text-[#8e909a] hover:text-white transition-colors flex items-center gap-1 font-medium">
              <span>View Site</span> &rarr;
            </a>
            <button
              (click)="onLogout()"
              class="text-[11px] text-red-400 hover:text-red-300 transition-colors font-medium cursor-pointer">
              Log out
            </button>
          </div>
        </div>

      </aside>

      <!-- MOBILE TOPBAR -->
      <div class="lg:hidden sticky top-0 z-40 bg-[#0b0c0f] border-b border-[#1a1c24] px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            (click)="toggleMobileMenu()"
            class="p-2 rounded-lg text-[#8e909a] hover:text-white hover:bg-[#16171f]">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded bg-[#14151a] border border-[#272935] flex items-center justify-center font-bold text-white text-xs">
              <span class="text-[#ff4d1c]">2</span>N
            </div>
            <span class="font-bold text-sm text-white tracking-wider">
              2NOMADS Admin
            </span>
          </div>
        </div>

        <button
          (click)="onLogout()"
          class="text-xs font-mono text-red-400 px-3 py-1.5 rounded hover:bg-red-950/30">
          Logout
        </button>
      </div>

      <!-- Mobile Nav Drawer -->
      @if (isMobileMenuOpen()) {
        <div class="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm animate-fadeIn" (click)="closeMobileMenu()">
          <div class="w-64 h-full bg-[#0b0c0f] border-r border-[#1a1c24] p-4 flex flex-col justify-between" (click)="$event.stopPropagation()">
            <div class="space-y-4">
              <div class="flex items-center justify-between pb-3 border-b border-[#1a1c24]">
                <div class="font-bold text-base text-white">2NOMADS Admin</div>
                <button (click)="closeMobileMenu()" class="p-1.5 text-[#8e909a] hover:text-white">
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
                  Comms Logs
                </a>
                <a routerLink="/admin/whatsapp" (click)="closeMobileMenu()" routerLinkActive="active-nav" class="nav-link">
                  WhatsApp Studio
                </a>
              </nav>
            </div>

            <div class="pt-4 border-t border-[#1a1c24]">
              <a routerLink="/" (click)="closeMobileMenu()" class="block text-xs text-[#8e909a] mb-2 hover:text-white">
                &larr; Return to Website
              </a>
              <button (click)="onLogout()" class="w-full py-2 rounded bg-red-950/40 text-red-400 text-xs font-bold uppercase">
                Log Out
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MAIN CONTENT OUTLET CONTAINER -->
      <div class="flex-1 min-w-0 flex flex-col min-h-screen">
        <main class="flex-1 w-full bg-[#070708] overflow-y-auto">
          <router-outlet></router-outlet>
        </main>
      </div>

    </div>
  `,
  styles: [`
    .sidebar-brand {
      height: 80px;
      display: flex;
      align-items: center;
      padding: 0 20px;
      border-bottom: 1px solid #1a1c24;
      gap: 12px;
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
      padding: 16px;
      border-top: 1px solid #1a1c24;
      background: #090a0d;
    }
    .sidebar-role-badge {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9px;
      padding: 3px 7px;
      border-radius: 5px;
      background: rgba(255, 77, 28, 0.15);
      color: #ff4d1c;
      border: 1px solid rgba(255, 77, 28, 0.3);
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
      border-top: 1px solid #161820;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.6);
      transition: all 0.2s ease;
      text-decoration: none;
    }
    .nav-link:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
    }
    .active-nav {
      background: #ff4d1c !important;
      color: #ffffff !important;
      box-shadow: 0 4px 16px rgba(255, 77, 28, 0.35);
    }
  `],
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);

  user = this.authService.currentUser;
  isMobileMenuOpen = signal(false);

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
