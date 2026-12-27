import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { WhatsappBtnComponent } from './components/whatsapp-btn/whatsapp-btn.component';
import { SeoService } from './services/seo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    WhatsappBtnComponent,
  ],
  template: `
    <router-outlet></router-outlet>
    @if (!isAdminRoute()) {
      <app-whatsapp-btn></app-whatsapp-btn>
    }
  `,
})
export class App {
  private router = inject(Router);
  private seo = inject(SeoService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  isAdminRoute = signal(false);

  constructor() {
    this.seo.init();
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        this.isAdminRoute.set(event.urlAfterRedirects.startsWith('/admin'));
        // On phones the page scrolls inside <body>, which the router's own scroll reset misses.
        if (this.isBrowser && !event.urlAfterRedirects.includes('#')) document.body.scrollTo({ top: 0, behavior: 'instant' });
      });
    this.isAdminRoute.set(this.router.url.startsWith('/admin'));
  }
}
export { App as AppComponent };
