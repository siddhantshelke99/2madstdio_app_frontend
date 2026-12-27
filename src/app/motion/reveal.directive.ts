import { AfterViewInit, Directive, ElementRef, OnDestroy, PLATFORM_ID, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Brings an element in once, the first time it is scrolled to. `appReveal` lifts it into place,
 * `appReveal="wipe"` uncovers it from the bottom edge. Prerendered HTML and visitors who prefer
 * reduced motion always get the finished state; the styles live in styles.css.
 */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements AfterViewInit, OnDestroy {
  readonly kind = input<'' | 'wipe'>('', { alias: 'appReveal' });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.el.classList.add('rv', this.kind() === 'wipe' ? 'rv-wipe' : 'rv-rise');
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        this.el.classList.add('rv-in');
        this.observer?.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    this.observer.observe(this.el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
