import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';

@Component({
  selector: 'app-privacy-policy-page',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>

    <main class="legal-page">
      <div class="legal-wrap">
        <div class="legal-kicker">LEGAL &amp; DATA PROTECTION · 2NOMADS STUDIO &amp; ACADEMY</div>
        <h1 class="legal-title">Privacy Policy &amp; Data Deletion</h1>
        <p class="legal-meta">
          Operated by <strong>VN VIDYUT PRIVATE LIMITED</strong> (2NOMADS Transportation Design Studio &amp; Academy, Bhosari MIDC, Pune, India) · Effective December 2026
        </p>

        <section class="legal-section">
          <h2>1. Information We Collect</h2>
          <p>
            When you register for an Academy course, submit an OEM studio project inquiry, or message our official WhatsApp Business desk (+91 73859 33321), we collect only the contact and application details you provide, such as your name, email address, phone/WhatsApp number, course preferences, and project brief.
          </p>
        </section>

        <section class="legal-section">
          <h2>2. How We Use Information</h2>
          <ul>
            <li>To process Academy admissions, send orientation updates, and manage student counseling.</li>
            <li>To respond to OEM automotive styling, clay modeling, scanning, and prototyping inquiries.</li>
            <li>To send requested updates via Email and Meta WhatsApp Cloud API in accordance with your consent.</li>
          </ul>
        </section>

        <section class="legal-section">
          <h2>3. WhatsApp Cloud API &amp; Third-Party Services</h2>
          <p>
            Our studio uses the official Meta WhatsApp Cloud API to deliver admissions confirmations, consultation replies, and support messages. Message metadata and content are processed securely under Meta's WhatsApp Business terms and never sold or shared with third-party advertisers.
          </p>
        </section>

        <section id="data-deletion" class="legal-section">
          <h2>4. Data Deletion Instructions</h2>
          <p>
            You may request access to, correction of, or complete deletion of your personal contact details and WhatsApp conversation records at any time by contacting our studio desk:
          </p>
          <ul>
            <li>Email: <a href="mailto:dkoren@2nomadstudio.com">dkoren&#64;2nomadstudio.com</a></li>
            <li>Phone / WhatsApp: <a href="tel:+917385933321">+91 73859 33321</a> | 020-2712 8267</li>
            <li>Address: MSEI, Plot No. T-153/1, Mahasainik Industrial Estate Rd, Bhosari MIDC, Pune 411026</li>
          </ul>
          <p>Verified deletion requests are fulfilled within 7 business days.</p>
        </section>
      </div>
    </main>

    <app-footer></app-footer>
  `,
  styles: [`
    .legal-page {
      min-height: 80vh;
      background: #09090b;
      color: #f5f5f7;
      padding: 130px 6vw 80px;
      font-family: 'Neurial Grotesk', system-ui, sans-serif;
    }
    .legal-wrap {
      max-width: 820px;
      margin: 0 auto;
    }
    .legal-kicker {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.2em;
      color: #ff4d1c;
      margin-bottom: 12px;
    }
    .legal-title {
      font-size: clamp(32px, 4vw, 48px);
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #ffffff;
      margin: 0 0 12px;
    }
    .legal-meta {
      font-size: 13.5px;
      color: rgba(245, 245, 247, 0.65);
      padding-bottom: 24px;
      margin-bottom: 32px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .legal-section {
      margin-bottom: 28px;
    }
    .legal-section h2 {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 10px;
    }
    .legal-section p,
    .legal-section li {
      font-size: 15px;
      line-height: 1.75;
      color: rgba(245, 245, 247, 0.82);
    }
    .legal-section ul {
      padding-left: 20px;
      margin: 8px 0;
    }
    .legal-section a {
      color: #ff4d1c;
      text-decoration: underline;
    }
  `],
})
export class PrivacyPolicyPageComponent {}
