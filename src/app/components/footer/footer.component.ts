import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="atelier-footer">
      <div class="footer-wrap">
        <div class="footer-col footer-col--brand">
          <div class="footer-brand">2<b>NOMADS</b></div>
          <p class="footer-tagline">
            Transportation Design Studio &amp; Academy<br>
            MSEI, Plot No. T-153/1, Mahasainik Industrial Estate Rd, opp. to Philips company,<br>
            T Block, MIDC, Bhosari, Pune, Pimpri-Chinchwad, Maharashtra 411026
          </p>
          <p class="footer-entity">VN VIDYUT PRIVATE LIMITED</p>
        </div>

        <div class="footer-col footer-col--nav">
          <span class="footer-col-label">Index</span>
          <a routerLink="/">Home Atelier</a>
          <a routerLink="/studio">OEM Studio Services</a>
          <a routerLink="/build-your-studio">Build Your Studio</a>
          <a routerLink="/" fragment="academy">Academy Curriculum</a>
          <a routerLink="/register">Master Classes · Season 01</a>
          <a routerLink="/gallery">Full 70+ Archive</a>
          <a routerLink="/careers">Careers &amp; Apprenticeships</a>
          <a routerLink="/contact">Contact Desk</a>
          <a routerLink="/privacy-policy">Privacy Policy</a>
        </div>

        <div class="footer-col footer-col--contact">
          <span class="footer-col-label">Studio Desk</span>
          <a href="mailto:dkoren@2nomadstudio.com">dkoren&#64;2nomadstudio.com</a>
          <a href="tel:+917385933321">+91 73859 33321</a>
          <a href="tel:+912027128267">020-2712 8267 (Landline)</a>
          <a href="https://wa.me/917385933321" target="_blank" rel="noopener">WhatsApp Desk</a>
          <div class="footer-admin-wrap">
            <a routerLink="/admin/login" class="footer-admin-link">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square">
                <rect x="3" y="11" width="18" height="11" rx="1"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span>Staff &amp; Admin Portal</span>
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© {{ currentYear }} 2NOMADS TRANSPORTATION DESIGN STUDIO &amp; ACADEMY</span>
        <span>PUNE, INDIA</span>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
