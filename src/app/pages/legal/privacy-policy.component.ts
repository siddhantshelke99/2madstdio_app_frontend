import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';

@Component({
  selector: 'app-privacy-policy-page',
  standalone: true,
  imports: [HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>

    <main class="page paper">
      <div class="legal">
        <h1>Privacy policy and data deletion</h1>
        <p class="legal-meta">
          Operated by <strong>VN VIDYUT PRIVATE LIMITED</strong> (2NOMADS Transportation Design Studio &amp; Academy, Bhosari MIDC, Pune, India) · Effective December 2026
        </p>

        <section>
          <h2>Information We Collect</h2>
          <p>
            When you register for an Academy course, submit an OEM studio project inquiry, or message our official WhatsApp Business desk (+91 73859 33321), we collect only the contact and application details you provide, such as your name, email address, phone/WhatsApp number, course preferences, and project brief.
          </p>
        </section>

        <section>
          <h2>How We Use Information</h2>
          <ul>
            <li>To process Academy admissions, send orientation updates, and manage student counseling.</li>
            <li>To respond to OEM automotive styling, clay modeling, scanning, and prototyping inquiries.</li>
            <li>To send requested updates via Email and Meta WhatsApp Cloud API in accordance with your consent.</li>
          </ul>
        </section>

        <section>
          <h2>WhatsApp Cloud API &amp; Third-Party Services</h2>
          <p>
            Our studio uses the official Meta WhatsApp Cloud API to deliver admissions confirmations, consultation replies, and support messages. Message metadata and content are processed securely under Meta's WhatsApp Business terms and never sold or shared with third-party advertisers.
          </p>
        </section>

        <section id="data-deletion">
          <h2>Data Deletion Instructions</h2>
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
  styleUrls: ['../page.css', './privacy-policy.component.css'],
})
export class PrivacyPolicyPageComponent {}
