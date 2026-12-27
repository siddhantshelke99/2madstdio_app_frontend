import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { RegistrationComponent } from '../../components/registration/registration.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, RegistrationComponent],
  template: `
    <app-header></app-header>

    <div class="page">
      <div class="wrap-inner">
        <main>
          <app-registration></app-registration>
        </main>
      </div>

      <footer class="page-footer">
        <div>© 2026 2NOMADS Transportation Design Studio &amp; Academy · Pune, India</div>
        <div class="footer-links">
          <a routerLink="/" class="footer-home-link">Return to Website</a>
          <span class="sep-dot">·</span>
          <a routerLink="/privacy-policy" class="footer-home-link">Privacy Policy</a>
          <span class="sep-dot">·</span>
          <a routerLink="/admin/login" class="admin-link">Staff &amp; Admin Portal</a>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .page {
      min-height: 100dvh;
      padding: 68px 0 32px;
      background: var(--atelier-ground);
      color: var(--atelier-ink);
      font-family: 'Inter', system-ui, sans-serif;
    }
    .wrap-inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0 5vw;
      box-sizing: border-box;
    }

    .page-footer {
      max-width: 1320px;
      margin: 40px auto 0;
      padding: 24px 5vw 0;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px 24px;
      font-size: 13px;
      line-height: 1.5;
      color: var(--atelier-muted);
      box-sizing: border-box;
    }
    .footer-links { display: flex; flex-wrap: wrap; gap: 4px 12px; }
    .footer-links a { color: var(--atelier-ink); text-decoration: none; }
    .footer-links a:hover { color: var(--atelier-accent); }

    @media (max-width: 760px) {
      /* Room for the floating WhatsApp button */
      .page { padding-bottom: 96px; }
    }
  `],
})
export class RegisterPageComponent {}
