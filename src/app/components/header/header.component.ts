import { Component, AfterViewInit, OnDestroy, inject, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header id="hdr" [class.solid]="isScrolled() || isSubPage()" [class.is-away]="isAway() && !isMenuOpen() && !openDropdown()">
      <a class="logo" (click)="scrollTo('#home', $event)" [routerLink]="['/']">2<b>NOMADS</b></a>

      <nav class="top">
        <div class="item" data-nav="who-we-are">
          <a href="/#who-we-are" (click)="scrollTo('#who-we-are', $event)">Who we are</a>
        </div>

        <div class="item" data-nav="academy" [class.open]="openDropdown() === 'academy'">
          <button type="button" (click)="toggleDropdown('academy', $event)">
            Academy <i class="caret"></i>
          </button>
          <div class="drop">
            <a href="/#transportation-design" (click)="scrollTo('#transportation-design', $event)">Transportation Design</a>
            <a href="/#clay-modelling" (click)="scrollTo('#clay-modelling', $event)">Clay Modelling</a>
            <a href="/#digital-sculpting" (click)="scrollTo('#digital-sculpting', $event)">Digital Sculpting</a>
            <a href="/#scanning" (click)="scrollTo('#scanning', $event)">Scanning</a>
            <a href="/#prototype" (click)="scrollTo('#prototype', $event)">Prototype, show and working</a>
            <a routerLink="/master-class" (click)="openDropdown.set(null)" class="drop-cta">Master Classes, Season 01</a>
          </div>
        </div>

        <div class="item" data-nav="studio" [class.open]="openDropdown() === 'studio'">
          <button type="button" (click)="toggleDropdown('studio', $event)">
            Studio <i class="caret"></i>
          </button>
          <div class="drop">
            <a routerLink="/studio" (click)="openDropdown.set(null)">Studio services</a>
            <a href="/#clay-service" (click)="scrollTo('#clay-service', $event)">Clay service</a>
            <a href="/#prototype-service" (click)="scrollTo('#prototype-service', $event)">Prototype service</a>
            <a routerLink="/build-your-studio" (click)="openDropdown.set(null)" class="drop-cta">
              Build your studio
            </a>
          </div>
        </div>

        <div class="item" data-nav="gallery">
          <a routerLink="/gallery">Gallery</a>
        </div>

        <div class="item" data-nav="careers">
          <a routerLink="/careers">Careers</a>
        </div>

        <div class="item" data-nav="testimony">
          <a href="/#testimony" (click)="scrollTo('#testimony', $event)">Testimony</a>
        </div>

        <!-- REGISTER BUTTON ROUTING DIRECTLY TO /register -->
        <div class="item" data-nav="register">
          <a routerLink="/register" class="nav-cta" title="Register for Academy Season 01">Register</a>
        </div>
      </nav>

      <div class="header-right-actions">
        <a routerLink="/register" class="mobile-header-register" title="Register Online">Register</a>
        <button
          class="burger"
          id="burger"
          [class.x]="isMenuOpen()"
          (click)="toggleMenu()"
          type="button"
          aria-label="Menu"
          title="Open Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>

    <!-- FULLSCREEN MOBILE MENU DRAWER -->
    <div class="overlay" id="overlay" [class.on]="isMenuOpen()">
      <div class="big">
        <a href="/#who-we-are" (click)="menuNavigate('#who-we-are', $event)">Who we are</a>
        <a href="/#story" (click)="menuNavigate('#story', $event)">Our story</a>
        
        <button type="button" (click)="toggleSubMenu('m-academy')">Academy {{ subMenuOpen() === 'm-academy' ? '−' : '+' }}</button>
        <div class="sub" [class.on]="subMenuOpen() === 'm-academy'">
          <a href="/#transportation-design" (click)="menuNavigate('#transportation-design', $event)">Transportation Design</a><br>
          <a href="/#clay-modelling" (click)="menuNavigate('#clay-modelling', $event)">Clay Modelling</a><br>
          <a href="/#digital-sculpting" (click)="menuNavigate('#digital-sculpting', $event)">Digital Sculpting</a><br>
          <a href="/#scanning" (click)="menuNavigate('#scanning', $event)">Scanning</a><br>
          <a href="/#prototype" (click)="menuNavigate('#prototype', $event)">Prototype, show and working</a><br>
          <a routerLink="/master-class" (click)="closeMenu()" class="menu-accent">Master Classes, Season 01</a>
        </div>

        <button type="button" (click)="toggleSubMenu('m-studio')">Studio {{ subMenuOpen() === 'm-studio' ? '−' : '+' }}</button>
        <div class="sub" [class.on]="subMenuOpen() === 'm-studio'">
          <a routerLink="/studio" (click)="closeMenu()">Studio services</a><br>
          <a href="/#clay-service" (click)="menuNavigate('#clay-service', $event)">Clay service</a><br>
          <a href="/#prototype-service" (click)="menuNavigate('#prototype-service', $event)">Prototype service</a><br>
          <a routerLink="/build-your-studio" (click)="closeMenu()" class="menu-accent">Build your studio</a>
        </div>

        <a routerLink="/gallery" (click)="isMenuOpen.set(false)">Gallery</a>
        <a routerLink="/careers" (click)="isMenuOpen.set(false)">Careers</a>
        <a routerLink="/register" (click)="isMenuOpen.set(false)" class="menu-accent">Register</a>
        <a href="/#testimony" (click)="menuNavigate('#testimony', $event)">Testimony</a>
        <a routerLink="/contact" (click)="isMenuOpen.set(false)">Contact</a>
        <a routerLink="/admin/login" (click)="isMenuOpen.set(false)" class="staff-link">Staff login</a>
      </div>

      <div class="side">
        <div class="side-heading">Studio</div>
        <p>MSEI, Plot No. T-153/1<br>Bhosari, Pune 411026</p>
        <div class="side-heading">Email</div>
        <p><a href="mailto:dkoren@2nomadstudio.com" (click)="trackContact('email')">dkoren&#64;2nomadstudio.com</a></p>
        <div class="side-heading">Phone &amp; Landline</div>
        <p><a href="tel:+917385933321" (click)="trackContact('phone')">+91 73859 33321</a><br><a href="tel:+912027128267" (click)="trackContact('landline')">020-2712 8267</a></p>
        <div class="side-heading">Studio Hours</div>
        <p>Mon – Fri · from 11:00 AM<br>Classes: Mon – Fri 6:30–10 PM, Sun 11 AM–8 PM<br>Saturday closed</p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --glide: cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    header#hdr {
      padding: 20px clamp(20px, 4.5vw, 96px);
      transition: transform 0.5s var(--glide), background 0.3s;
    }
    header#hdr.solid {
      padding: 14px clamp(20px, 4.5vw, 96px);
      background: var(--atelier-ground);
      border-bottom-color: transparent;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    header#hdr.is-away:not(:focus-within) {
      transform: translateY(-101%);
    }
    header#hdr a.logo {
      font-size: 24px;
      letter-spacing: -0.04em !important;
    }
    nav.top {
      gap: 4px;
      margin-right: 0;
    }
    nav.top > .item > a,
    nav.top > .item > button {
      padding: 10px 14px;
      border-radius: 0;
      font-size: 16px;
      letter-spacing: 0 !important;
      text-transform: none;
      opacity: 1;
    }
    nav.top > .item > a:hover,
    nav.top > .item > button:hover {
      background: none;
      color: var(--atelier-accent);
    }
    nav.top > .item > a.nav-cta {
      margin-left: 14px;
      padding: 13px 20px !important;
      border-radius: 0;
      box-shadow: none;
      color: var(--atelier-ground) !important;
      font-weight: 700 !important;
    }
    nav.top > .item > a.nav-cta:hover {
      background: var(--atelier-ink) !important;
      transform: none;
      box-shadow: none;
    }
    .drop {
      top: calc(100% + 14px);
      padding: 12px 0;
      border: 0;
      border-radius: 0;
      background: var(--atelier-surface-elevated);
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      transform: none;
      clip-path: inset(0 0 100% 0);
      transition: clip-path 0.4s var(--glide), visibility 0.4s, opacity 0.1s;
    }
    .item.open .drop {
      clip-path: inset(0);
    }
    .drop a,
    .drop a.drop-cta {
      margin: 0;
      padding: 11px 22px;
      border: 0;
      border-radius: 0;
      font: 500 17px/1.25 var(--display);
      color: var(--atelier-ink);
    }
    .drop a:hover,
    .drop a.drop-cta:hover {
      padding-left: 22px;
      background: none;
      color: var(--atelier-accent);
    }
    .drop a.drop-cta {
      color: var(--atelier-accent);
    }
    .header-right-actions {
      display: none;
    }
    .overlay {
      background: var(--atelier-ground);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      opacity: 1;
      clip-path: inset(0 0 100% 0);
      transition: clip-path 0.6s cubic-bezier(0.7, 0, 0.2, 1), visibility 0.6s;
    }
    .overlay.on {
      clip-path: inset(0);
    }
    .overlay .big a:hover,
    .overlay .big button:hover {
      transform: none;
    }
    .overlay .sub a {
      font: 500 19px/1.5 var(--display);
    }
    .overlay .big .menu-accent {
      color: var(--atelier-accent);
    }
    .overlay .side .side-heading {
      color: var(--atelier-ink);
      font: 700 17px/1.3 var(--display);
      letter-spacing: 0;
      text-transform: none;
    }
    .overlay .side p {
      font: 400 17px/1.55 var(--display);
    }
    .overlay .big a.staff-link {
      margin-top: 20px;
      color: var(--atelier-muted);
      font: 500 17px/1.3 var(--display);
      letter-spacing: 0;
    }
    @media (max-width: 960px) {
      .header-right-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .mobile-header-register {
        display: inline-flex;
        align-items: center;
        min-height: 40px;
        padding: 0 16px;
        background: var(--atelier-accent);
        color: var(--atelier-ground);
        font: 700 15px/1 var(--display);
        text-decoration: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      header#hdr,
      .drop,
      .overlay {
        transition: none;
      }
    }
  `],
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private router = inject(Router);

  isScrolled = signal(false);
  /** True while reading downwards; the bar slides back in on the first scroll up. */
  isAway = signal(false);
  isSubPage = signal(false);
  isMenuOpen = signal(false);
  openDropdown = signal<string | null>(null);
  subMenuOpen = signal<string | null>(null);

  private cleanupListeners: Array<() => void> = [];

  ngAfterViewInit(): void {
    const syncRoute = (url: string) => {
      const path = url.split('#')[0].split('?')[0];
      this.isSubPage.set(path !== '' && path !== '/' && path !== '/academy');
    };
    syncRoute(this.router.url);
    const navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => syncRoute(e.urlAfterRedirects));
    this.cleanupListeners.push(() => navSub.unsubscribe());

    if (!this.isBrowser) return;

    const mainEl = document.getElementById('main');
    let lastTop = 0;
    const onScroll = () => {
      const top = Math.max(
        mainEl ? mainEl.scrollTop : 0,
        window.scrollY || 0,
        document.documentElement?.scrollTop || 0,
        document.body?.scrollTop || 0
      );
      this.isScrolled.set(top > 30);
      if (Math.abs(top - lastTop) > 6) {
        this.isAway.set(top > lastTop && top > 160);
        lastTop = top;
      }
    };

    if (mainEl) {
      mainEl.addEventListener('scroll', onScroll, { passive: true });
      this.cleanupListeners.push(() => mainEl.removeEventListener('scroll', onScroll));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.body.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupListeners.push(() => {
      window.removeEventListener('scroll', onScroll);
      document.body.removeEventListener('scroll', onScroll);
    });
    onScroll();

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.item')) {
        this.openDropdown.set(null);
      }
    };
    document.addEventListener('click', onDocClick);
    this.cleanupListeners.push(() => document.removeEventListener('click', onDocClick));
  }

  toggleDropdown(name: string, event: MouseEvent): void {
    event.stopPropagation();
    this.openDropdown.update((current) => (current === name ? null : name));
  }

  toggleMenu(): void {
    this.isMenuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  toggleSubMenu(id: string): void {
    this.subMenuOpen.update((cur) => (cur === id ? null : id));
  }

  private readonly analytics = inject(AnalyticsService);

  trackContact(channel: 'email' | 'phone' | 'landline'): void {
    this.analytics.trackContactClick(channel, 'mobile_menu_drawer');
  }

  scrollTo(targetId: string, event?: Event): void {
    event?.preventDefault();
    this.openDropdown.set(null);
    this.isMenuOpen.set(false);

    const cleanId = targetId.replace(/^#/, '');
    const currentPath = this.router.url.split('#')[0].split('?')[0];
    const isHomePage = currentPath === '' || currentPath === '/';

    if (!isHomePage) {
      if (cleanId === 'home' || !cleanId) {
        this.router.navigate(['/']);
      } else {
        this.router.navigate(['/'], { fragment: cleanId });
      }
      return;
    }

    if (cleanId === 'home' || !cleanId) {
      const mainEl = document.getElementById('main');
      if (mainEl) {
        mainEl.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const disciplineIds = new Set([
      'transportation-design',
      'clay-modelling',
      'digital-sculpting',
      'scanning',
      'prototype',
    ]);
    if (disciplineIds.has(cleanId)) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('atelier:discipline', { detail: cleanId }));
      }
      return;
    }

    const el = document.getElementById(cleanId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  menuNavigate(targetId: string, event?: Event): void {
    event?.preventDefault();
    this.isMenuOpen.set(false);
    this.scrollTo(targetId);
  }

  ngOnDestroy(): void {
    this.cleanupListeners.forEach((fn) => fn());
    this.cleanupListeners = [];
  }
}
