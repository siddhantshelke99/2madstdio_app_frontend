import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { NomadsTitleStrategy } from './nomads-title.strategy';
import { SeoService } from './seo.service';
import { ROUTE_SEO_REGISTRY, SITE_ORIGIN } from './seo.config';

describe('SeoService', () => {
  let service: SeoService;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SeoService,
        provideRouter([]),
        { provide: TitleStrategy, useClass: NomadsTitleStrategy },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
    TestBed.inject(Router);
    service = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    doc.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
    doc.getElementById('nomads-seo-jsonld')?.remove();
  });

  it('sets unique title, description, single HTTPS canonical, OG/Twitter tags, and JSON-LD on public routes', () => {
    service.applyForUrl('/studio?utm_source=test#top');

    expect(doc.title).toContain('Automotive Clay Modelling');

    const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    expect(desc).toContain('Bhosari MIDC, Pune');

    const canonicals = doc.querySelectorAll('link[rel="canonical"]');
    expect(canonicals.length).toBe(1);
    expect(canonicals[0].getAttribute('href')).toBe(`${SITE_ORIGIN}/studio`);

    expect(doc.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(
      `${SITE_ORIGIN}/studio`
    );
    expect(doc.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe(
      'summary_large_image'
    );

    const jsonLdEl = doc.getElementById('nomads-seo-jsonld');
    expect(jsonLdEl).toBeTruthy();
    const parsed = JSON.parse(jsonLdEl!.textContent || '{}');
    expect(parsed['@context']).toBe('https://schema.org');
    expect(Array.isArray(parsed['@graph'])).toBe(true);
    expect(parsed['@graph'].some((node: Record<string, unknown>) => {
      const t = node['@type'];
      return Array.isArray(t) && t.includes('AutomotiveBusiness') && t.includes('EducationalOrganization');
    })).toBe(true);
  });

  it('canonicalizes /academy duplicate route back to root URL', () => {
    service.applyForUrl('/academy');

    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical).toBe(`${SITE_ORIGIN}/`);
  });

  it('applies strict noindex, nofollow and removes canonical + JSON-LD on /admin routes', () => {
    service.applyForUrl('/');
    expect(doc.getElementById('nomads-seo-jsonld')).toBeTruthy();

    service.applyForUrl('/admin/login');
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow, noarchive'
    );
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.getElementById('nomads-seo-jsonld')).toBeNull();
  });

  it('merges route extra structured data without duplicating the script tag', () => {
    service.applyForUrl('/gallery');
    service.setRouteExtraSchemas('/gallery', [
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/gallery#works`,
        name: 'Featured Portfolio Works',
      },
    ]);

    const scripts = doc.querySelectorAll('script#nomads-seo-jsonld');
    expect(scripts.length).toBe(1);
    const parsed = JSON.parse(scripts[0].textContent || '{}');
    expect(parsed['@graph'].some((n: Record<string, unknown>) => n['@id'] === `${SITE_ORIGIN}/gallery#works`)).toBe(true);
  });

  it('keeps every route title concise (<= 70 chars) and description within 160 characters', () => {
    for (const [routePath, meta] of Object.entries(ROUTE_SEO_REGISTRY)) {
      expect(meta.title.length, `${routePath} title too long`).toBeLessThanOrEqual(70);
      expect(meta.description.length, `${routePath} description too long`).toBeLessThanOrEqual(160);
      expect(meta.description.length, `${routePath} description too short`).toBeGreaterThanOrEqual(40);
    }
  });
});
