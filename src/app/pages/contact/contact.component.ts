import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { InquiryComponent } from '../../components/inquiry/inquiry.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, InquiryComponent],
  template: `
    <app-header></app-header>

    <div class="page-container">
      <div class="content-wrap">
        <div class="top-nav-bar">
          <a routerLink="/" class="back-link" title="Return to 2NOMADS Studio Website">
            <svg class="back-icon" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            <span>Return to Studio</span>
          </a>

          <div class="portal-badge">
            <span class="status-square"></span>
            <span>STUDIO DESK · PUNE</span>
          </div>
        </div>

        <div class="contact-page-split">
          <div class="contact-page-left">
            <div class="cp-kicker">
              <span class="cp-rule"></span>
              <span>ATELIER DISPATCH · BHOSARI, PUNE</span>
            </div>
            <h1 class="cp-title">Direct Studio <br>&amp; OEM Desk.</h1>
            <p class="cp-lead">
              Submit a confidential OEM clay modelling brief, exhibition showpiece RFP, or Academy admissions question directly to founder R Donshong Koren.
            </p>

            <div class="cp-ledger">
              <div class="cp-row">
                <span class="cp-key">01 / DIRECT EMAIL</span>
                <a href="mailto:dkoren@2nomadstudio.com" class="cp-val cp-link">dkoren&#64;2nomadstudio.com</a>
              </div>
              <div class="cp-row">
                <span class="cp-key">02 / HOTLINE &amp; WHATSAPP</span>
                <div class="cp-stack">
                  <a href="tel:+917385933321" class="cp-val cp-link">+91 73859 33321</a>
                  <a href="tel:+912027128267" class="cp-val cp-link">020-2712 8267 (Landline)</a>
                  <a href="https://wa.me/917385933321" target="_blank" rel="noopener" class="cp-wa">WhatsApp Desk</a>
                </div>
              </div>
              <div class="cp-row">
                <span class="cp-key">03 / STUDIO FLOOR</span>
                <span class="cp-val">Mahasainik Industrial Estate Rd, opp. to Philips company,<br>T Block, MIDC, Bhosari, Pune, Pimpri-Chinchwad,<br>Maharashtra 411026 (Plot No. T-153/1)</span>
              </div>
              <div class="cp-row">
                <span class="cp-key">04 / HOURS</span>
                <span class="cp-val">Studio · Mon – Fri 11:00 AM onwards<br>Academy · Mon – Fri 18:30–22:00 · Sun 11:00–20:00 (Sat Closed)</span>
              </div>
            </div>
          </div>

          <div class="contact-page-right">
            <h2 class="sr-only">Project Brief &amp; Studio Location</h2>
            <app-inquiry></app-inquiry>
          </div>
        </div>

        <!-- Studio Location Map Band -->
        <div class="contact-map-band">
          <div class="map-band-bar">
            <div class="map-band-meta">
              <span class="map-band-kicker">STUDIO LOCATION · MIDC, BHOSARI</span>
              <span class="map-band-addr">Mahasainik Industrial Estate Rd, opp. to Philips company, T Block, MIDC, Bhosari, Pimpri-Chinchwad, Maharashtra 411026</span>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Mahasainik+Industrial+Estate+Rd,+opp.+to+Philips+company,+T+Block,+MIDC,+Bhosari,+Pune,+Pimpri-Chinchwad,+Maharashtra+411026"
              target="_blank"
              rel="noopener noreferrer"
              class="map-ext-link">
              <span>Open in Google Maps</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </a>
          </div>
          <div class="map-frame-wrap">
            <iframe
              class="studio-map-frame"
              title="2NOMADS Studio Location — Bhosari MIDC, Pune"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=Mahasainik+Industrial+Estate+Rd,+opp.+to+Philips+company,+T+Block,+MIDC,+Bhosari,+Pune,+Pimpri-Chinchwad,+Maharashtra+411026&t=&z=16&ie=UTF8&iwloc=&output=embed">
            </iframe>
          </div>
        </div>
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
    .page-container {
      min-height: 100vh;
      background: #0A0B0D;
      color: #F3F2EE;
      padding-top: 100px;
      padding-bottom: 48px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .content-wrap {
      max-width: 1320px;
      width: 100%;
      margin: 0 auto;
      padding: 20px 5vw;
      box-sizing: border-box;
    }
    .top-nav-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 36px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      flex-wrap: wrap;
    }
    .contact-page-split {
      display: grid;
      grid-template-columns: minmax(300px, 0.85fr) minmax(0, 1.15fr);
      gap: 4.5rem;
      align-items: start;
    }
    .contact-page-left {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .cp-kicker {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #8E929B;
    }
    .cp-rule {
      width: 22px;
      height: 1px;
      background: #ff4d1c;
    }
    .cp-title {
      font-family: var(--display, 'Neurial Grotesk', sans-serif);
      font-size: clamp(2.2rem, 4vw, 3.5rem);
      font-weight: 700;
      line-height: 1.04;
      letter-spacing: -0.03em;
      color: #F3F2EE;
      margin: 0;
    }
    .cp-lead {
      font-size: 0.94rem;
      line-height: 1.65;
      color: #8E929B;
      max-width: 44ch;
      margin: 0;
    }
    .cp-ledger {
      margin-top: 0.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .cp-row {
      display: grid;
      grid-template-columns: 165px minmax(0, 1fr);
      gap: 1rem;
      padding: 1rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      align-items: baseline;
    }
    .cp-key {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.16em;
      color: #8E929B;
    }
    .cp-stack {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }
    .cp-val {
      font-size: 0.89rem;
      line-height: 1.55;
      color: #F3F2EE;
      text-decoration: none;
    }
    .cp-link:hover {
      color: #ff4d1c;
    }
    .cp-wa {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #ff4d1c;
      text-decoration: none;
      border-bottom: 1px solid rgba(255, 77, 28, 0.35);
      padding-bottom: 2px;
    }
    .contact-page-right {
      width: 100%;
      min-width: 0;
    }
    @media (max-width: 960px) {
      .contact-page-split {
        grid-template-columns: 1fr;
        gap: 2.5rem;
      }
    }
    @media (max-width: 580px) {
      .cp-row {
        grid-template-columns: 1fr;
        gap: 0.35rem;
      }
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
    .portal-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #F3F2EE;
      background: #121418;
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 7px 14px;
      border-radius: 2px;
    }
    .status-square {
      width: 6px;
      height: 6px;
      background: #ff4d1c;
      border-radius: 1px;
    }
    .page-footer {
      max-width: 1320px;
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
    }
    .footer-home-link:hover {
      color: #ff4d1c;
    }
    .sep-dot {
      color: rgba(255, 255, 255, 0.25);
    }
    .admin-link {
      color: #ff4d1c;
      text-decoration: none;
    }
    .admin-link:hover {
      text-decoration: underline;
    }
  `],
})
export class ContactPageComponent {}
