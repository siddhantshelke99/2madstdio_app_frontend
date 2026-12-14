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
      <!-- Ambient Backdrop & Blueprint Grid -->
      <div class="reg-ambient" aria-hidden="true">
        <div class="reg-grid-overlay"></div>
        <div class="reg-orb reg-orb--primary"></div>
        <div class="reg-orb reg-orb--secondary"></div>
      </div>

      <div class="content-wrapper">
        <header class="top-nav-bar reg-rise" style="--rise-delay: 0ms;">
          <a routerLink="/" class="back-link glass-pill" title="Return to 2NOMADS Studio Website">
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

          <div class="status-tag glass-pill">
            <span class="live-dot-wrap">
              <span class="live-ping"></span>
              <span class="live-square"></span>
            </span>
            <span>ADMISSIONS OPEN · PUNE STUDIO</span>
          </div>
        </header>

        <section class="admissions-hero reg-rise" style="--rise-delay: 80ms;">
          <div class="hero-kicker">
            <span class="hero-kicker-rule"></span>
            <span>2NOMADS ACADEMY · ADMISSIONS</span>
          </div>
          <h1 class="hero-headline">
            Studio Bench <span class="headline-shine">Application</span>
          </h1>
          <p class="hero-sub">
            Reserve your seat for hands-on automotive clay modelling, Class-A surfacing, and vehicle prototyping in Pune. Mentored directly by senior OEM styling designers.
          </p>

          <div class="meta-specs glass-panel">
            <div class="meta-spec-item">
              <span class="spec-idx">01</span>
              <span class="spec-label">12 Studio Benches · 1:1 Armatures</span>
            </div>
            <div class="meta-spec-item">
              <span class="spec-idx">02</span>
              <span class="spec-label">Bhosari MIDC Studio, Pune</span>
            </div>
            <div class="meta-spec-item">
              <span class="spec-idx">03</span>
              <span class="spec-label">Evening &amp; Sunday Batches</span>
            </div>
          </div>
        </section>

        <main class="form-wrapper reg-rise" style="--rise-delay: 160ms;">
          <h2 class="sr-only">Academy Course Application Form</h2>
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
    :host {
      display: block;
    }

    .page-container {
      position: relative;
      isolation: isolate;
      overflow-x: clip;
      min-height: 100vh;
      min-height: 100dvh;
      background: #0A0B0D;
      padding-top: 104px;
      padding-bottom: 56px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: #F3F2EE;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    /* Ambient Glow & Subtle Blueprint Grid */
    .reg-ambient {
      position: absolute;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      pointer-events: none;
    }
    .reg-grid-overlay {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
      background-size: 64px 64px;
      mask-image: radial-gradient(ellipse 85% 65% at 50% 15%, #000 35%, transparent 100%);
      -webkit-mask-image: radial-gradient(ellipse 85% 65% at 50% 15%, #000 35%, transparent 100%);
    }
    .reg-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(110px);
      opacity: 0.24;
      will-change: transform;
    }
    .reg-orb--primary {
      width: 34rem;
      height: 34rem;
      top: -10rem;
      right: -8rem;
      background: #ff4d1c;
      animation: orbDriftA 16s ease-in-out infinite alternate;
    }
    .reg-orb--secondary {
      width: 30rem;
      height: 30rem;
      top: 38%;
      left: -12rem;
      background: #2f6f8f;
      animation: orbDriftB 20s ease-in-out infinite alternate;
    }

    .content-wrapper {
      max-width: 1180px;
      width: 100%;
      margin: 0 auto;
      padding: 0 5vw;
      box-sizing: border-box;
    }

    /* Reset global section rules inside hero */
    section.admissions-hero {
      min-height: 0 !important;
      height: auto !important;
      display: block !important;
      overflow: visible !important;
      max-width: 860px;
      margin: 0 0 36px;
    }
    section.admissions-hero::after {
      display: none !important;
    }

    /* Glass Primitives */
    .glass-pill {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
      border: 1px solid rgba(255, 255, 255, 0.12);
      -webkit-backdrop-filter: blur(16px) saturate(140%);
      backdrop-filter: blur(16px) saturate(140%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .glass-panel {
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.025));
      border: 1px solid rgba(255, 255, 255, 0.12);
      -webkit-backdrop-filter: blur(18px) saturate(140%);
      backdrop-filter: blur(18px) saturate(140%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 16px 40px rgba(0, 0, 0, 0.35);
    }

    .top-nav-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 36px;
      padding-bottom: 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      flex-wrap: wrap;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #C4C7CE;
      text-decoration: none;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      transition: color 0.22s ease, border-color 0.22s ease, transform 0.22s ease, background 0.22s ease;
      padding: 9px 16px;
      border-radius: 9999px;
    }
    .back-link .back-icon {
      transition: transform 0.22s ease;
    }
    .back-link:hover {
      color: #FFFFFF;
      border-color: rgba(255, 77, 28, 0.65);
      background: rgba(255, 77, 28, 0.12);
      transform: translateY(-1px);
    }
    .back-link:hover .back-icon {
      transform: translateX(-3px);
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
      gap: 10px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #F3F2EE;
      padding: 8px 16px;
      border-radius: 9999px;
    }
    .live-dot-wrap {
      position: relative;
      width: 8px;
      height: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .live-square {
      width: 7px;
      height: 7px;
      background: #ff4d1c;
      border-radius: 9999px;
      position: relative;
      z-index: 1;
    }
    .live-ping {
      position: absolute;
      inset: -3px;
      border-radius: 9999px;
      background: rgba(255, 77, 28, 0.55);
      animation: livePulse 2s cubic-bezier(0, 0, 0.2, 1) infinite;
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
      width: 28px;
      height: 1px;
      background: #ff4d1c;
    }
    .hero-headline {
      font-family: 'Neurial Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-size: clamp(34px, 4.8vw, 54px);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.06;
      color: #F3F2EE;
      margin: 0 0 14px;
    }
    .headline-shine {
      background: linear-gradient(90deg, #ff4d1c, #ffd6c9, #ff4d1c);
      background-size: 200% auto;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: textShine 6s linear infinite;
    }
    .hero-sub {
      font-size: 15.5px;
      line-height: 1.65;
      color: #9EA3AD;
      margin: 0 0 24px;
      max-width: 62ch;
    }

    .meta-specs {
      display: grid;
      grid-template-columns: repeat(3, max-content);
      justify-content: space-between;
      gap: 12px 24px;
      padding: 14px 20px;
      border-radius: 16px;
    }
    .meta-spec-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      letter-spacing: 0.08em;
      color: #F3F2EE;
    }
    .spec-idx {
      color: #ff4d1c;
      font-weight: 700;
      padding: 3px 7px;
      border-radius: 6px;
      background: rgba(255, 77, 28, 0.12);
      border: 1px solid rgba(255, 77, 28, 0.3);
      flex-shrink: 0;
    }
    .spec-label {
      color: #D7D9DF;
      line-height: 1.35;
    }

    .form-wrapper {
      width: 100%;
    }

    .page-footer {
      max-width: 1180px;
      width: 100%;
      margin: 56px auto 0;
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
      box-sizing: border-box;
    }
    .footer-links {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .footer-home-link {
      color: #F3F2EE;
      text-decoration: none;
      transition: color 0.2s ease;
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

    /* Motion Animations */
    .reg-rise {
      animation: regRise 0.65s cubic-bezier(0.22, 1, 0.36, 1) var(--rise-delay, 0ms) both;
    }

    @keyframes regRise {
      from {
        opacity: 0;
        transform: translateY(22px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes orbDriftA {
      to { transform: translate(-70px, 90px) scale(1.15); }
    }
    @keyframes orbDriftB {
      to { transform: translate(80px, -90px) scale(1.18); }
    }
    @keyframes textShine {
      to { background-position: 200% center; }
    }
    @keyframes livePulse {
      0% { transform: scale(0.95); opacity: 0.8; }
      75%, 100% { transform: scale(2.1); opacity: 0; }
    }

    @media (max-width: 768px) {
      .page-container {
        padding-top: 90px;
        padding-bottom: 108px;
      }
      .breadcrumb-trail {
        display: none;
      }
      .meta-specs {
        grid-template-columns: 1fr;
        gap: 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .reg-rise,
      .reg-orb,
      .headline-shine,
      .live-ping {
        animation: none !important;
      }
      .back-link,
      .back-link .back-icon {
        transition: none !important;
      }
    }
  `],
})
export class RegisterPageComponent {}
