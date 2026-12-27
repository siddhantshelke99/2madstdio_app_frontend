import { ApplicationRef, Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { PhotoViewerComponent, ViewerPhoto } from '../../components/photo-viewer/photo-viewer.component';
import { RevealDirective } from '../../motion/reveal.directive';
import { SeoService } from '../../services/seo.service';
import { SITE_ORIGIN } from '../../services/seo.config';
import { WORKS, WorkGroup } from './works';

type Filter = 'all' | WorkGroup;

@Component({
  selector: 'app-gallery-page',
  standalone: true,
  imports: [RouterModule, HeaderComponent, FooterComponent, PhotoViewerComponent, RevealDirective],
  templateUrl: './gallery.component.html',
  styleUrls: ['../page.css', './gallery.component.css'],
})
export class GalleryComponent implements OnInit {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly app = inject(ApplicationRef);
  private readonly seo = inject(SeoService);

  readonly works = WORKS;
  readonly filter = signal<Filter>('all');

  readonly filters: Array<{ id: Filter; label: string }> = [
    { id: 'all', label: 'Everything' },
    { id: 'motorcycles', label: 'Motorcycles and scooters' },
    { id: 'cars', label: 'Cars' },
    { id: 'clay', label: 'Clay' },
    { id: 'studio', label: 'Inside the studio' },
  ];

  readonly shown = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? this.works : this.works.filter((work) => work.groups.includes(filter));
  });

  readonly photos = computed<ViewerPhoto[]>(() =>
    this.shown().map((work) => ({
      image: `/images/work/${work.file}.webp`,
      alt: `${work.title}, ${work.subtitle}`,
      title: work.title,
      text: work.quote,
      credit: work.credit,
    }))
  );

  ngOnInit(): void {
    this.seo.setRouteExtraSchemas('/gallery', [
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/gallery#archive`,
        name: '2NOMADS Automotive Clay & Prototype Archive',
        numberOfItems: this.works.length,
        itemListElement: this.works.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'ImageObject',
            name: item.title,
            caption: `${item.subtitle} — ${item.quote}`,
            contentUrl: `${SITE_ORIGIN}/images/work/${item.file}.webp`,
            creator: { '@type': 'Organization', name: '2NOMADS' },
          },
        })),
      },
    ]);
    if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /** Photos that stay on the wall glide to their new places where the browser supports it. */
  show(filter: Filter): void {
    if (filter === this.filter()) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !document.startViewTransition) {
      this.filter.set(filter);
      return;
    }
    document.startViewTransition(() => {
      this.filter.set(filter);
      this.app.tick();
    });
  }
}
