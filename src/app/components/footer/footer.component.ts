import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  template: `
    <footer class="site-foot">
      <div class="foot-top">
        <p class="foot-address">
          <strong>Transportation Design Studio &amp; Academy</strong><br>
          MSEI, Plot No. T-153/1, Mahasainik Industrial Estate Rd, opp. to Philips company,
          T Block, MIDC, Bhosari, Pune, Pimpri-Chinchwad, Maharashtra 411026
        </p>
        <nav class="foot-links" aria-label="Footer">
          <a routerLink="/" fragment="who-we-are">Who we are</a>
          <a routerLink="/" fragment="story">Our story</a>
          <a routerLink="/" fragment="academy">Academy</a>
          <a routerLink="/master-class">Season 01</a>
          <a routerLink="/studio">Studio services</a>
          <a routerLink="/build-your-studio">Build your studio</a>
          <a routerLink="/gallery">Gallery</a>
          <a routerLink="/careers">Careers</a>
          <a routerLink="/" fragment="testimony">Testimony</a>
          <a routerLink="/contact">Contact</a>
        </nav>
        <div class="foot-links foot-contact">
          <a href="mailto:dkoren@2nomadstudio.com">dkoren&#64;2nomadstudio.com</a>
          <a href="tel:+917385933321">+91 73859 33321</a>
          <a href="tel:+912027128267">020-2712 8267</a>
          <a href="https://wa.me/917385933321" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
      <div class="foot-mark" aria-hidden="true">2<b>NOMADS</b></div>
      <div class="foot-legal">
        <span>© {{ currentYear }} 2NOMADS, VN VIDYUT PRIVATE LIMITED</span>
        <span>
          <a routerLink="/privacy-policy">Privacy policy</a>
          <a routerLink="/admin/login">Staff login</a>
        </span>
      </div>
    </footer>
  `,
  styles: [`
    .site-foot {
      margin: 0;
      padding: clamp(56px, 7vw, 112px) clamp(20px, 4.5vw, 96px) 24px;
      background: var(--atelier-ground);
      color: var(--atelier-ink);
      font: 400 17px/1.55 var(--display);
      letter-spacing: 0;
      overflow: hidden;
    }
    .foot-top {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 2.4fr);
      gap: 40px clamp(32px, 5vw, 96px);
    }
    .foot-address {
      max-width: 27em;
      margin: 0;
      color: #a9acb3;
    }
    .foot-address strong {
      color: var(--atelier-ink);
    }
    .foot-links {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 24px;
      align-content: start;
    }
    .foot-contact {
      grid-template-columns: 1fr;
    }
    a {
      padding: 4px 0;
      color: inherit;
      font-weight: 500;
      text-decoration: none;
      transition: color 0.2s;
    }
    a:hover {
      color: var(--atelier-accent);
    }
    .foot-mark {
      margin: clamp(48px, 7vw, 112px) 0 18px -0.03em;
      font-size: 19.5vw;
      font-weight: 700;
      line-height: 0.78;
      letter-spacing: -0.035em;
      white-space: nowrap;
    }
    .foot-mark b {
      color: var(--atelier-accent);
      font-weight: 700;
    }
    .foot-legal {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px 32px;
      color: #a9acb3;
      padding-bottom: 60px;
      font-size: 15px;
    }
    .foot-legal a + a {
      margin-left: 24px;
    }
    @media (max-width: 900px) {
      .foot-top {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `],
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
