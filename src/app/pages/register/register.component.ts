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

    <div class="page-container">
      <div class="content-wrapper">
        <header class="top-nav-bar">
          <a routerLink="/" class="back-link" title="Return to 2NOMADS Studio Website">
            <svg class="back-icon" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            <span>Return to Studio</span>
          </a>

          <div class="breadcrumb-trail">
            <span class="bc-item">2NOMADS</span>
            <span class="bc-sep">/</span>
            <span class="bc-item">ACADEMY</span>
            <span class="bc-sep">/</span>
            <span class="bc-active">SEASON 01 ADMISSIONS</span>
          </div>

          <div class="status-tag">
            <span class="live-square"></span>
            <span>ADMISSIONS OPEN · PUNE STUDIO</span>
          </div>
        </header>

        <div class="admissions-hero">
          <div class="hero-kicker">
            <span class="hero-kicker-rule"></span>
            <span>2NOMADS ACADEMY · ADMISSIONS</span>
          </div>
          <h1 class="hero-headline">Studio Bench Application</h1>
          <p class="hero-sub">
            Reserve your seat for hands-on automotive clay modelling, Class-A surfacing, and vehicle prototyping in Pune. Mentored directly by senior OEM styling designers.
          </p>

          <div class="meta-specs">
            <div class="meta-spec-item">01 / 12 BENCHES</div>
            <div class="meta-spec-item">02 / BHOSARI STUDIO, PUNE</div>
            <div class="meta-spec-item">03 / EVENING &amp; SUNDAY BATCHES</div>
          </div>
        </div>

        <main class="form-wrapper">
          <app-registration></app-registration>
        </main>
      </div>

      <footer class="page-footer">
        <div>© 2026 2NOMADS Transportation Design Studio &amp; Academy · Pune, India</div>
        <div class="footer-links">
          <a routerLink="/" class="footer-home-link">Return to Website</a>
          <span class="sep-dot">·</span>
          <a routerLink="/admin/login" class="admin-link">Staff &amp; Admin Portal</a>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .page-container {
      min-height: 100vh;
      min-height: 100dvh;
      background: #0A0B0D;
      padding-top: 100px;
      padding-bottom: 56px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: #F3F2EE;
      font-family: 'Neurial Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .content-wrapper {
      max-width: 980px;
      width: 100%;
      margin: 0 auto;
      padding: 0 5vw;
      box-sizing: border-box;
    }

    .top-nav-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 40px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      flex-wrap: wrap;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #8E929B;
      text-decoration: none;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      transition: color 0.2s ease, border-color 0.2s ease;
      padding: 8px 14px;
      border-radius: 2px;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .back-link:hover {
      color: #F3F2EE;
      border-color: #ff4d1c;
    }

    .breadcrumb-trail {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.12em;
      color: #8E929B;
    }
    .bc-sep {
      color: rgba(255, 255, 255, 0.2);
    }
    .bc-active {
      color: #F3F2EE;
    }

    .status-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #F3F2EE;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 7px 14px;
      border-radius: 2px;
    }
    .live-square {
      width: 6px;
      height: 6px;
      background: #ff4d1c;
      border-radius: 1px;
    }

    .admissions-hero {
      max-width: 700px;
      margin: 0 0 36px;
    }
    .hero-kicker {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.18em;
      color: #8E929B;
      margin-bottom: 14px;
    }
    .hero-kicker-rule {
      width: 24px;
      height: 1px;
      background: #ff4d1c;
    }
    .hero-headline {
      font-size: clamp(32px, 4.5vw, 48px);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.08;
      color: #F3F2EE;
      margin: 0 0 14px;
    }
    .hero-sub {
      font-size: 15px;
      line-height: 1.65;
      color: #8E929B;
      margin: 0 0 24px;
    }

    .meta-specs {
      display: grid;
      grid-template-columns: repeat(3, max-content);
      gap: 12px 28px;
      padding: 14px 0;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .meta-spec-item {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.12em;
      color: #F3F2EE;
    }

    .form-wrapper {
      width: 100%;
    }

    .page-footer {
      max-width: 980px;
      width: 100%;
      margin: 48px auto 0;
      padding: 24px 5vw 0;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #8E929B;
    }
    .footer-links {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .footer-home-link {
      color: #F3F2EE;
      text-decoration: none;
    }
    .footer-home-link:hover {
      color: #ff4d1c;
    }
    .sep-dot {
      color: rgba(255, 255, 255, 0.2);
    }
    .admin-link {
      color: #ff4d1c;
      text-decoration: none;
    }
    .admin-link:hover {
      text-decoration: underline;
    }

    @media (max-width: 768px) {
      .breadcrumb-trail {
        display: none;
      }
      .meta-specs {
        grid-template-columns: 1fr;
        gap: 8px;
      }
    }
  `],
})
export class RegisterPageComponent {}
