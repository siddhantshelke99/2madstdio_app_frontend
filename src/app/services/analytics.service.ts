import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { ANALYTICS_CONFIG } from '../../environments/analytics.config';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type ContactChannel = 'whatsapp' | 'phone' | 'landline' | 'email';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private initialized = false;

  /**
   * Initializes Google Tag Manager or Google Analytics 4 when real IDs are
   * configured in `analytics.config.ts`. Safe no-op during SSR or when unset.
   */
  init(): void {
    if (!this.isBrowser || this.initialized) return;
    this.initialized = true;

    const win = this.document.defaultView;
    if (!win) return;

    win.dataLayer = win.dataLayer || [];

    const gtmId = ANALYTICS_CONFIG.gtmContainerId.trim();
    const gaId = ANALYTICS_CONFIG.gaMeasurementId.trim();

    if (/^GTM-[A-Z0-9]+$/i.test(gtmId)) {
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const script = this.document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
      this.document.head.appendChild(script);
      return;
    }

    if (/^G-[A-Z0-9]+$/i.test(gaId)) {
      win.gtag = (...args: unknown[]) => {
        win.dataLayer?.push(args);
      };
      win.gtag('js', new Date());
      win.gtag('config', gaId, { send_page_view: false });

      const script = this.document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      this.document.head.appendChild(script);
    }
  }

  trackPageView(pagePath: string, pageTitle: string): void {
    if (!this.isBrowser) return;
    const cleanPath = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
    if (cleanPath.startsWith('/admin')) return;

    this.pushEvent('page_view', {
      page_path: cleanPath,
      page_title: pageTitle,
      page_location: `${ANALYTICS_CONFIG.siteUrl}${cleanPath === '/' ? '/' : cleanPath}`,
    });
  }

  trackInquirySubmit(inquiryType: string, source: string): void {
    this.pushEvent('generate_lead', {
      event_category: 'inquiry',
      inquiry_type: inquiryType,
      form_source: source,
    });
  }

  trackCourseRegistration(courseTitle: string, preferredBatch?: string | null): void {
    this.pushEvent('academy_registration', {
      event_category: 'academy',
      course_title: courseTitle,
      preferred_batch: preferredBatch || 'unspecified',
    });
  }

  trackCareerApplication(positionTitle: string): void {
    this.pushEvent('career_application', {
      event_category: 'careers',
      position_title: positionTitle,
    });
  }

  trackStudioKitInquiry(selectedItemCount: number): void {
    this.pushEvent('studio_kit_quote', {
      event_category: 'studio_kit',
      item_count: selectedItemCount,
    });
  }

  trackContactClick(channel: ContactChannel, source: string): void {
    this.pushEvent('contact_click', {
      event_category: 'engagement',
      contact_channel: channel,
      click_source: source,
    });
  }

  private pushEvent(
    eventName: string,
    params: Record<string, string | number | boolean>
  ): void {
    if (!this.isBrowser) return;
    const win = this.document.defaultView;
    if (!win) return;

    if (typeof win.gtag === 'function') {
      win.gtag('event', eventName, params);
      return;
    }

    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({ event: eventName, ...params });
  }
}
