import { DOCUMENT } from '@angular/common';
import { Injectable, Injector, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { ANALYTICS_CONFIG } from '../../environments/analytics.config';
import { AnalyticsService } from './analytics.service';
import {
  ADMIN_NOINDEX_META,
  ROUTE_SEO_REGISTRY,
  RouteSeoMeta,
  SITE_IDENTITY,
  SITE_ORIGIN,
  VERIFIED_COURSES,
} from './seo.config';

const JSON_LD_SCRIPT_ID = 'nomads-seo-jsonld';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly analytics = inject(AnalyticsService);

  private initialized = false;
  private currentPath = '/';
  private readonly routeSchemaOverrides = new Map<string, Record<string, unknown>[]>();

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.analytics.init();
    const router = this.injector.get(Router);
    this.applyForUrl(router.url);

    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = this.applyForUrl(event.urlAfterRedirects || event.url);
        this.analytics.trackPageView(path, this.titleService.getTitle());
      });
  }

  /**
   * Registers additional route-scoped JSON-LD schema nodes (e.g. gallery ImageObjects,
   * careers ItemList, or dynamically fetched Course entries) and immediately refreshes
   * `<script type="application/ld+json">` if the supplied path is currently active.
   */
  setRouteExtraSchemas(routePath: string, extraNodes: Record<string, unknown>[]): void {
    const normalized = this.normalizePath(routePath);
    this.routeSchemaOverrides.set(normalized, extraNodes);
    if (this.currentPath === normalized) {
      const config = this.resolveConfig(normalized);
      this.syncStructuredData(normalized, config);
    }
  }

  applyForUrl(rawUrl: string): string {
    const path = this.normalizePath(rawUrl);
    this.currentPath = path;

    const config = this.resolveConfig(path);
    const isAdmin = path === '/admin' || path.startsWith('/admin/');

    this.titleService.setTitle(config.title);
    this.meta.updateTag({ name: 'robots', content: config.robots });

    this.syncVerificationTag();

    if (isAdmin) {
      this.meta.removeTag("name='description'");
      this.removeCanonical();
      this.clearSocialMeta();
      this.removeJsonLd();
      return path;
    }

    const canonicalUrl = this.toCanonicalUrl(config.canonicalPath ?? path);

    this.meta.updateTag({ name: 'description', content: config.description });
    this.setCanonical(canonicalUrl);

    this.meta.updateTag({ property: 'og:type', content: config.ogType });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_IDENTITY.brandName });
    this.meta.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: config.ogImage });
    this.meta.updateTag({ property: 'og:image:alt', content: config.ogImageAlt });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: config.ogImage });
    this.meta.updateTag({ name: 'twitter:image:alt', content: config.ogImageAlt });

    this.syncStructuredData(path, config);
    return path;
  }

  normalizePath(rawUrl: string): string {
    const withoutQueryOrHash = (rawUrl || '/').split(/[?#]/)[0] || '/';
    const prefixed = withoutQueryOrHash.startsWith('/')
      ? withoutQueryOrHash
      : `/${withoutQueryOrHash}`;
    if (prefixed.length > 1) {
      return prefixed.replace(/\/+$/, '') || '/';
    }
    return '/';
  }

  private resolveConfig(path: string): RouteSeoMeta {
    if (path === '/admin' || path.startsWith('/admin/')) {
      return ADMIN_NOINDEX_META;
    }
    return ROUTE_SEO_REGISTRY[path] ?? ROUTE_SEO_REGISTRY['/'];
  }

  private toCanonicalUrl(canonicalPath: string): string {
    const clean = this.normalizePath(canonicalPath);
    return clean === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${clean}`;
  }

  private setCanonical(href: string): void {
    const links = Array.from(this.document.querySelectorAll('link[rel="canonical"]'));
    let primary = links[0] as HTMLLinkElement | undefined;
    for (let i = 1; i < links.length; i += 1) {
      links[i].remove();
    }
    if (!primary) {
      primary = this.document.createElement('link');
      primary.setAttribute('rel', 'canonical');
      this.document.head.appendChild(primary);
    }
    primary.setAttribute('href', href);
  }

  private removeCanonical(): void {
    this.document.querySelectorAll('link[rel="canonical"]').forEach((node) => node.remove());
  }

  private clearSocialMeta(): void {
    const props = [
      'og:type',
      'og:site_name',
      'og:locale',
      'og:title',
      'og:description',
      'og:url',
      'og:image',
      'og:image:alt',
    ];
    for (const prop of props) {
      this.meta.removeTag(`property='${prop}'`);
    }
    const names = [
      'twitter:card',
      'twitter:title',
      'twitter:description',
      'twitter:image',
      'twitter:image:alt',
    ];
    for (const name of names) {
      this.meta.removeTag(`name='${name}'`);
    }
  }

  private syncVerificationTag(): void {
    const token = ANALYTICS_CONFIG.googleSiteVerification.trim();
    if (token) {
      this.meta.updateTag({ name: 'google-site-verification', content: token });
    } else {
      this.meta.removeTag("name='google-site-verification'");
    }
  }

  private syncStructuredData(path: string, config: RouteSeoMeta): void {
    const canonicalUrl = this.toCanonicalUrl(config.canonicalPath ?? path);
    const pageUrl = this.toCanonicalUrl(path);
    const isAliasedToCanonical = canonicalUrl !== pageUrl;
    const entityBaseUrl = canonicalUrl;
    const graph: Record<string, unknown>[] = [];

    graph.push(this.buildOrganizationEntity());

    if (config.includeSiteGraph) {
      graph.push(this.buildWebSiteEntity());
    }

    graph.push({
      '@type': config.pageType ?? 'WebPage',
      '@id': `${entityBaseUrl}#webpage`,
      url: entityBaseUrl,
      name: config.title,
      description: config.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      about: { '@id': `${SITE_ORIGIN}/#organization` },
      mainEntityOfPage: canonicalUrl,
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: config.ogImage,
        caption: config.ogImageAlt,
      },
    });

    if (!isAliasedToCanonical && config.breadcrumbs?.length) {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${entityBaseUrl}#breadcrumb`,
        itemListElement: config.breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: this.toCanonicalUrl(crumb.path),
        })),
      });
    }

    if (config.includeStudioServices) {
      graph.push(this.buildStudioServiceEntity(entityBaseUrl));
    }

    if (config.includeStudioKitService) {
      graph.push(this.buildStudioKitEntity(entityBaseUrl));
    }

    if (config.includeCourseCatalog) {
      graph.push(...this.buildCourseEntities());
    }

    const extras = this.routeSchemaOverrides.get(path);
    if (extras?.length) {
      graph.push(...extras);
    }

    const payload = {
      '@context': 'https://schema.org',
      '@graph': graph,
    };

    let script = this.document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_SCRIPT_ID;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(payload);
  }

  private removeJsonLd(): void {
    this.document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
  }

  private buildOrganizationEntity(): Record<string, unknown> {
    return {
      '@type': ['Organization', 'AutomotiveBusiness', 'EducationalOrganization'],
      '@id': `${SITE_ORIGIN}/#organization`,
      name: SITE_IDENTITY.brandName,
      alternateName: SITE_IDENTITY.alternateName,
      legalName: SITE_IDENTITY.legalName,
      url: SITE_IDENTITY.siteUrl,
      email: SITE_IDENTITY.email,
      telephone: SITE_IDENTITY.telephone,
      logo: {
        '@type': 'ImageObject',
        url: SITE_IDENTITY.logoUrl,
      },
      image: SITE_IDENTITY.defaultImageUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: SITE_IDENTITY.address.streetAddress,
        addressLocality: SITE_IDENTITY.address.addressLocality,
        addressRegion: SITE_IDENTITY.address.addressRegion,
        postalCode: SITE_IDENTITY.address.postalCode,
        addressCountry: SITE_IDENTITY.address.addressCountry,
      },
      areaServed: [
        { '@type': 'City', name: 'Pune' },
        { '@type': 'State', name: 'Maharashtra' },
        { '@type': 'Country', name: 'India' },
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: SITE_IDENTITY.telephone,
          contactType: 'customer service',
          email: SITE_IDENTITY.email,
          areaServed: 'IN',
          availableLanguage: ['en', 'hi'],
        },
        {
          '@type': 'ContactPoint',
          telephone: SITE_IDENTITY.landline,
          contactType: 'sales',
          email: SITE_IDENTITY.email,
          areaServed: 'IN',
        },
      ],
      knowsAbout: [
        'Transportation Design',
        'Automotive Clay Modelling',
        'Digital Sculpting',
        'Class-A Surface Development',
        'Automotive 3D Scanning',
        'Reverse Engineering',
        'Automotive Prototype Development',
        'EV Prototype Development',
      ],
    };
  }

  private buildWebSiteEntity(): Record<string, unknown> {
    return {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: SITE_IDENTITY.siteUrl,
      name: SITE_IDENTITY.alternateName,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    };
  }

  private buildStudioServiceEntity(pageUrl: string): Record<string, unknown> {
    return {
      '@type': 'Service',
      '@id': `${pageUrl}#oem-services`,
      serviceType: 'Automotive Design, Clay Modelling & Prototype Development',
      provider: { '@id': `${SITE_ORIGIN}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: '2NOMADS OEM Studio Services',
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Automotive Clay Modelling & Full-Scale Styling Bucks',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Class-A Surface Development & Digital Sculpting',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Automotive 3D Scanning & Reverse Engineering',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Show Vehicle & Running EV Prototype Development',
            },
          },
        ],
      },
    };
  }

  private buildStudioKitEntity(pageUrl: string): Record<string, unknown> {
    return {
      '@type': 'Service',
      '@id': `${pageUrl}#studio-kit`,
      serviceType: 'Turnkey Automotive Clay & Design Studio Equipment Setup',
      provider: { '@id': `${SITE_ORIGIN}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
      description:
        'Custom furniture, clay sculpting tools, digital and fabrication equipment, safety gear, and demonstration scale models for design institutes and OEM studios.',
    };
  }

  private buildCourseEntities(): Record<string, unknown>[] {
    return [
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/register#courses`,
        name: '2NOMADS Academy Courses',
        itemListElement: VERIFIED_COURSES.map((course, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Course',
            name: course.name,
            description: course.description,
            provider: { '@id': `${SITE_ORIGIN}/#organization` },
            hasCourseInstance: {
              '@type': 'CourseInstance',
              courseMode: course.mode,
              location: {
                '@type': 'Place',
                name: '2NOMADS Studio & Academy',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: SITE_IDENTITY.address.streetAddress,
                  addressLocality: SITE_IDENTITY.address.addressLocality,
                  addressRegion: SITE_IDENTITY.address.addressRegion,
                  postalCode: SITE_IDENTITY.address.postalCode,
                  addressCountry: SITE_IDENTITY.address.addressCountry,
                },
              },
            },
            offers: {
              '@type': 'Offer',
              category: 'Paid',
              priceCurrency: 'INR',
              price: course.priceInr,
            },
          },
        })),
      },
    ];
  }
}
