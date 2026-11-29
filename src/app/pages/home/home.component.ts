import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { InquiryComponent } from '../../components/inquiry/inquiry.component';

interface DisciplineSpec {
  id: string;
  index: string;
  title: string;
  code: string;
  phaseLabel: string;
  specBadge: string;
  captionTag: string;
  image: string;
  alt: string;
  brief: string;
  syllabus: string[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HeaderComponent,
    InquiryComponent,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  /** Feature flag: hide testimonials band until verified client/student quotes are published. */
  readonly SHOW_TESTIMONIALS = false;

  isVideoMuted = signal<boolean>(true);
  activeDiscipline = signal<number>(0);

  readonly disciplines: DisciplineSpec[] = [
    {
      id: 'transportation-design',
      index: '01',
      title: 'Transportation Design',
      code: 'CONCEPT',
      phaseLabel: 'PHASE 01 · CONCEPT',
      specBadge: '12 WK · STUDIO & SKETCH',
      captionTag: 'PROPORTION · PACKAGE · RENDERING',
      image: '/media/td-paper-sketch.jpg',
      alt: 'Transportation Design automotive concept sketch by R. Donshong Koren',
      brief:
        'Learn how a vehicle is born — from research and package hardpoints to hand sketching, proportion refinement, and virtual KeyShot rendering on real studio briefs.',
      syllabus: [
        'Research & concept thinking',
        'Sketching & proportion hardpoints',
        'Digital KeyShot rendering',
        'OEM design presentation formats',
      ],
    },
    {
      id: 'clay-modelling',
      index: '02',
      title: 'Clay Modelling',
      code: '1:1 CLAY',
      phaseLabel: 'PHASE 02 · PHYSICAL SURFACING',
      specBadge: '08 WK · OFFLINE BENCH',
      captionTag: 'ARMATURES · CHAVANT · HIGHLIGHTS',
      image: '/media/academy-art.jpg',
      alt: 'Clay modeller shaping a full-size scooter model in the 2NOMADS studio',
      brief:
        'The craft at the heart of automotive styling. Master steel armatures, industrial Chavant clay build-up, traditional slickers/rakes, and reading highlights under studio light.',
      syllabus: [
        'Steel armature & foam build-up',
        'Traditional clay rakes & slicker tools',
        'Surface & highlight continuity reading',
        'Scale 1:4 to full-size 1:1 models',
      ],
    },
    {
      id: 'digital-sculpting',
      index: '03',
      title: 'Digital Sculpting',
      code: 'CLASS-A CAD',
      phaseLabel: 'PHASE 03 · 3D CAS SURFACING',
      specBadge: '10 WK · ALIAS & SUB-D',
      captionTag: 'NURBS · G2/G3 · CNC TOOLPATH',
      image: '/images/gallery/studio-16.jpg',
      alt: 'Dual-screen digital sculpting Class-A NURBS workstation at 2NOMADS',
      brief:
        'Sculpt volume on screen with the same surface intuition learned in clay. Develop G2/G3 continuous geometry ready for CNC milling, additive printing, or visualization.',
      syllabus: [
        'Class-A NURBS surface development',
        'Alias & Sub-D form refinement',
        'Calibrated CGI visualization',
        'CAM prep for milling & 3D printing',
      ],
    },
    {
      id: 'scanning',
      index: '04',
      title: 'Scanning',
      code: 'METROLOGY',
      phaseLabel: 'PHASE 04 · OPTICAL REVERSE LOOP',
      specBadge: '04 WK · ±0.02 MM',
      captionTag: 'BLUE-LIGHT LASER · POINT CLOUD',
      image: '/media/scan-poster.jpg',
      alt: 'Optical blue-light 3D laser scanning of a clay scooter buck',
      brief:
        'Bridge the physical buck and mathematical CAD loop. Capture full-size clay models in 3D, decimate point clouds, and reverse-engineer clean surfaces back into engineering.',
      syllabus: [
        'Optical blue-light scanning workflow',
        'Dense point cloud & mesh cleanup',
        'Closed-loop clay-to-digital transfer',
        'Reverse engineering surface basics',
      ],
    },
    {
      id: 'prototype',
      index: '05',
      title: 'Prototype — Show & Working',
      code: 'FABRICATION',
      phaseLabel: 'PHASE 05 · CAPSTONE BUILD',
      specBadge: '12 WK · EV & ICE RIGS',
      captionTag: 'SPACEFRAME · FRP · RUNNING EV',
      image: '/media/prototype-art.jpg',
      alt: 'Hand-built running roadster prototype assembled in the 2NOMADS workshop',
      brief:
        'Transform approved forms into tangible road-going hardware. Learn pattern tooling, FRP composite layups, exhibition show finishing, and running EV chassis fabrication.',
      syllabus: [
        'Hard modelling, patterns & tooling',
        'FRP composite layup & show finish',
        'Motor show prototype assembly',
        'Working EV & ICE running build',
      ],
    },
  ];

  private readonly disciplineIndexByFragment: Record<string, number> = {
    'transportation-design': 0,
    'clay-modelling': 1,
    'digital-sculpting': 2,
    scanning: 3,
    prototype: 4,
  };

  private cleanupFns: Array<() => void> = [];

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.route.fragment.subscribe((frag) => {
      if (!frag) return;
      if (frag in this.disciplineIndexByFragment) {
        this.activeDiscipline.set(this.disciplineIndexByFragment[frag]);
        const scrollAcademy = () => {
          document.getElementById('academy')?.scrollIntoView({ behavior: 'smooth' });
        };
        setTimeout(scrollAcademy, 100);
        setTimeout(scrollAcademy, 350);
        return;
      }

      const scrollToFragment = () => {
        document.getElementById(frag)?.scrollIntoView({ behavior: 'smooth' });
      };
      setTimeout(scrollToFragment, 100);
      setTimeout(scrollToFragment, 350);
    });

    this.route.url.subscribe((segments) => {
      const path = segments.map((s) => s.path).join('/');
      const pathToSection: Record<string, string> = {
        register: 'enroll',
        enroll: 'enroll',
        contact: 'contact',
        academy: 'academy',
        studio: 'studio',
      };
      if (pathToSection[path]) {
        setTimeout(() => {
          document.getElementById(pathToSection[path])?.scrollIntoView({ behavior: 'smooth' });
        }, 200);
      }
    });

    const onDisciplineEvent = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id in this.disciplineIndexByFragment) {
        this.activeDiscipline.set(this.disciplineIndexByFragment[id]);
      }
    };
    window.addEventListener('atelier:discipline', onDisciplineEvent);
    this.cleanupFns.push(() => window.removeEventListener('atelier:discipline', onDisciplineEvent));

    this.initPageInteractions();
  }

  setDiscipline(index: number): void {
    this.activeDiscipline.set(index);
  }

  private initPageInteractions(): void {
    const main = document.getElementById('main');
    if (!main) return;

    const sections = [...document.querySelectorAll('section')];

    let ticking = false;
    const updateParallax = () => {
      const viewHeight = main.clientHeight;
      const isDesktop = window.innerWidth > 960;

      sections.forEach((s) => {
        const rect = s.getBoundingClientRect();
        if (rect.bottom >= -100 && rect.top <= viewHeight + 100) {
          const centerOffset = rect.top + rect.height / 2 - viewHeight / 2;
          const heroBg = s.querySelector('.bg-hero') as HTMLElement | null;
          if (heroBg) {
            heroBg.style.setProperty('--py', `${(rect.top * 0.14).toFixed(1)}px`);
          }
          if (isDesktop) {
            const sidePhoto = s.querySelector('.side-photo') as HTMLElement | null;
            if (sidePhoto) {
              sidePhoto.style.setProperty('--py', `${(centerOffset * -0.055).toFixed(1)}px`);
            }
          }
        }
      });

      revealSections();
      ticking = false;
    };

    const revealSections = () => {
      const vh = main.clientHeight || window.innerHeight;
      sections.forEach((s) => {
        if (s.classList.contains('in')) return;
        const r = s.getBoundingClientRect();
        if (r.top < vh * 1.05 && r.bottom > -80) s.classList.add('in');
      });
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupFns.push(() => main.removeEventListener('scroll', onScroll));

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) e.target.classList.add('in');
          });
        },
        { root: main, threshold: [0, 0.05], rootMargin: '120px 0px 80px 0px' }
      );
      sections.forEach((s) => io.observe(s));
      this.cleanupFns.push(() => io.disconnect());
    }
    revealSections();

    this.initGallerySystem(main);
    this.initShowcaseVideoScrubber(main);
    this.initClayScrollShowcase(main);
  }

  /**
   * Dedicated OEM Scroll-Driven Video Scrubbing Showcase:
   * - Syncs #clayScrollVideo playback cleanly with scroll progress via rAF + IntersectionObserver
   * - Drives floating technical callouts [0..2] and telemetry fill bar
   * - Falls back cleanly to high-res poster / static stack when placeholder MP4 is absent,
   *   on mobile viewports, or when prefers-reduced-motion is active.
   */
  private initClayScrollShowcase(main: HTMLElement): void {
    const showcase = document.getElementById('oem-scroll-showcase');
    const videoEl = document.getElementById('clayScrollVideo') as HTMLVideoElement | null;
    const fillEl = document.getElementById('oemScrubFill');
    const callouts = [...document.querySelectorAll('.oem-callout-item')] as HTMLElement[];
    const stepLabels = [...document.querySelectorAll('#oemScrubSteps span')] as HTMLElement[];

    if (!showcase) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = () => window.innerWidth <= 768;

    let targetProgress = 0;
    let currentProgress = 0;
    let videoReady = false;
    let isSeeking = false;

    const applyVideoSeek = () => {
      if (!videoEl || !videoReady || isSeeking || !videoEl.duration || isMobile() || prefersReducedMotion) {
        return;
      }
      const targetTime = Math.max(0, Math.min(videoEl.duration - 0.01, currentProgress * videoEl.duration));
      if (Math.abs(videoEl.currentTime - targetTime) > 0.015) {
        videoEl.currentTime = targetTime;
      }
    };

    if (videoEl) {
      const markReady = () => {
        if (videoEl.readyState >= 1 && isFinite(videoEl.duration) && videoEl.duration > 0) {
          videoReady = true;
          videoEl.classList.add('is-ready');
          showcase.classList.remove('fallback-mode');
          if (!isMobile() && !prefersReducedMotion) {
            videoEl.pause();
            applyVideoSeek();
          }
        }
      };
      const markFallback = () => {
        videoReady = false;
        videoEl.classList.remove('is-ready');
        showcase.classList.add('fallback-mode');
      };

      if (videoEl.error) {
        markFallback();
      } else if (videoEl.readyState >= 1) {
        markReady();
      }

      videoEl.addEventListener('loadedmetadata', markReady);
      videoEl.addEventListener('canplay', markReady);
      videoEl.addEventListener('error', markFallback);
      this.cleanupFns.push(() => {
        videoEl.removeEventListener('loadedmetadata', markReady);
        videoEl.removeEventListener('canplay', markReady);
        videoEl.removeEventListener('error', markFallback);
      });
    }

    const updateUI = (progress: number) => {
      showcase.style.setProperty('--scrub-progress', progress.toFixed(4));
      if (fillEl) {
        fillEl.style.width = `${(progress * 100).toFixed(1)}%`;
      }
      const activeIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      callouts.forEach((el, idx) => el.classList.toggle('is-active', idx === activeIdx));
      stepLabels.forEach((el, idx) => el.classList.toggle('is-active', idx === activeIdx));
    };

    updateUI(0);

    if (prefersReducedMotion || isMobile()) {
      if (prefersReducedMotion || !videoReady) {
        showcase.classList.add('fallback-mode');
      }
      if (videoEl && !prefersReducedMotion) {
        videoEl.muted = true;
        videoEl.loop = true;
        videoEl.play().catch(() => {});
      }
      return;
    }

    let inView = false;
    let rafPending = false;

    const onSeeking = () => { isSeeking = true; };
    const onSeeked = () => {
      isSeeking = false;
      applyVideoSeek();
    };
    if (videoEl) {
      videoEl.addEventListener('seeking', onSeeking);
      videoEl.addEventListener('seeked', onSeeked);
      this.cleanupFns.push(() => {
        videoEl.removeEventListener('seeking', onSeeking);
        videoEl.removeEventListener('seeked', onSeeked);
      });
    }

    const render = () => {
      rafPending = false;
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0008) {
        currentProgress += diff * 0.28;
        rafPending = true;
        requestAnimationFrame(render);
      } else {
        currentProgress = targetProgress;
      }

      updateUI(currentProgress);
      applyVideoSeek();
    };

    const scheduleRender = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(render);
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          inView = entries.some((e) => e.isIntersecting);
          if (inView) scheduleRender();
        },
        { root: main, threshold: 0 }
      );
      obs.observe(showcase);
      this.cleanupFns.push(() => obs.disconnect());
    } else {
      inView = true;
    }

    const onScroll = () => {
      if (!inView) return;
      const rect = showcase.getBoundingClientRect();
      const totalDist = rect.height - window.innerHeight;
      if (totalDist <= 0) return;
      targetProgress = Math.max(0, Math.min(1, -rect.top / totalDist));
      scheduleRender();
    };

    main.addEventListener('scroll', onScroll, { passive: true });
    this.cleanupFns.push(() => main.removeEventListener('scroll', onScroll));
    onScroll();
  }

  private initGallerySystem(main: HTMLElement): void {
    const filterBtns = document.querySelectorAll('.g-filter-btn');
    const cards = [...document.querySelectorAll('.gallery-card')] as HTMLElement[];
    const lightbox = document.getElementById('galleryLightbox');
    if (!lightbox || !cards.length) return;

    const glImage = document.getElementById('glImage') as HTMLImageElement | null;
    const glVideo = document.getElementById('glVideo') as HTMLVideoElement | null;
    const glTag = document.getElementById('glTag');
    const glCounter = document.getElementById('glCounter');
    const glTitle = document.getElementById('glTitle');
    const glDesc = document.getElementById('glDesc');
    const glClose = document.getElementById('glClose');
    const glPrev = document.getElementById('glPrev');
    const glNext = document.getElementById('glNext');
    const glBackdrop = document.getElementById('glBackdrop');
    const glFullscreenBtn = document.getElementById('glFullscreenBtn');
    const glZoomBtn = document.getElementById('glZoomBtn');
    const glStage = document.getElementById('glStage');
    const glBody = document.getElementById('glBody');

    let currentFilter = 'all';
    let activeCards = [...cards];
    let activeIndex = 0;
    let isZoomed = false;

    const matchesFilter = (card: HTMLElement, filter: string): boolean => {
      if (filter === 'all') return true;
      const cat = card.dataset['category'] || '';
      const tags = (card.dataset['tags'] || '').toLowerCase();
      const isVideo = card.dataset['mediaType'] === 'video' || !!card.dataset['videoSrc'];
      if (filter === 'reels') return isVideo || tags.includes('reel') || tags.includes('reels');
      return cat === filter || tags.includes(filter);
    };

    const setCount = (id: string, val: number) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val).padStart(2, '0');
    };
    setCount('countAll', cards.length);
    setCount('countWork', cards.filter((c) => matchesFilter(c, 'work')).length);
    setCount('countClay', cards.filter((c) => matchesFilter(c, 'clay')).length);
    setCount('countReels', cards.filter((c) => matchesFilter(c, 'reels')).length);

    const applyFilter = () => {
      activeCards = [];
      cards.forEach((card) => {
        if (matchesFilter(card, currentFilter)) {
          card.classList.remove('g-hidden');
          activeCards.push(card);
        } else {
          card.classList.add('g-hidden');
        }
      });
    };

    filterBtns.forEach((btn) => {
      const el = btn as HTMLElement;
      btn.addEventListener('click', () => {
        const filter = el.dataset['filter'] || 'all';
        if (filter === currentFilter) return;
        currentFilter = filter;
        filterBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        applyFilter();
      });
    });

    applyFilter();

    const resetZoom = () => {
      isZoomed = false;
      glStage?.classList.remove('gl-zoomed');
      glZoomBtn?.classList.remove('is-active');
    };

    const cardIsVideo = () => {
      const card = activeCards[activeIndex];
      return card ? !!card.dataset['videoSrc'] : false;
    };

    const renderLightboxItem = () => {
      const card = activeCards[activeIndex];
      if (!card) return;
      resetZoom();

      const imgEl = card.querySelector('img') as HTMLImageElement | null;
      const titleEl = card.querySelector('.gallery-card-title');
      const descEl = card.querySelector('.gallery-card-desc');
      const metaEl = card.querySelector('.gallery-meta-line');
      const videoSrc = card.dataset['videoSrc'];

      if (glTitle) glTitle.textContent = titleEl?.textContent || '';
      if (glDesc) glDesc.textContent = descEl?.textContent || '';
      if (glTag) glTag.textContent = metaEl?.textContent || 'STUDIO ARCHIVE';
      if (glCounter) {
        glCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(activeCards.length).padStart(2, '0')}`;
      }

      if (videoSrc && glVideo) {
        if (glImage) glImage.style.display = 'none';
        glVideo.style.display = 'block';
        glVideo.src = videoSrc;
        glVideo.currentTime = 0;
        glVideo.play().catch(() => {});
        if (glZoomBtn) glZoomBtn.style.display = 'none';
      } else {
        if (glVideo) {
          glVideo.pause();
          glVideo.style.display = 'none';
        }
        if (glZoomBtn) glZoomBtn.style.display = 'flex';
        if (glImage) {
          glImage.style.display = 'block';
          glImage.src = imgEl?.src || '';
          glImage.alt = imgEl?.alt || '';
        }
      }
    };

    const openLightbox = (idx: number) => {
      if (idx < 0 || idx >= activeCards.length) return;
      activeIndex = idx;
      renderLightboxItem();
      lightbox.hidden = false;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
      main.style.overflow = 'hidden';
      glClose?.focus();
    };

    const closeLightbox = () => {
      resetZoom();
      if (glVideo) glVideo.pause();
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      lightbox.classList.remove('active');
      setTimeout(() => {
        lightbox.hidden = true;
        document.body.style.overflow = '';
        main.style.overflow = '';
      }, 220);
    };

    const showNext = () => {
      if (!activeCards.length) return;
      activeIndex = (activeIndex + 1) % activeCards.length;
      renderLightboxItem();
    };

    const showPrev = () => {
      if (!activeCards.length) return;
      activeIndex = (activeIndex - 1 + activeCards.length) % activeCards.length;
      renderLightboxItem();
    };

    const toggleZoom = () => {
      if (cardIsVideo()) return;
      isZoomed = !isZoomed;
      glStage?.classList.toggle('gl-zoomed', isZoomed);
      glZoomBtn?.classList.toggle('is-active', isZoomed);
    };

    glZoomBtn?.addEventListener('click', toggleZoom);
    glImage?.addEventListener('dblclick', toggleZoom);

    const toggleNativeFullscreen = () => {
      const iconExpand = glFullscreenBtn?.querySelector('.icon-expand') as HTMLElement | null;
      const iconCompress = glFullscreenBtn?.querySelector('.icon-compress') as HTMLElement | null;
      if (!document.fullscreenElement) {
        const req = lightbox.requestFullscreen || (lightbox as any).webkitRequestFullscreen;
        if (req) {
          req.call(lightbox).catch(() => {});
          if (iconExpand) iconExpand.style.display = 'none';
          if (iconCompress) iconCompress.style.display = 'block';
        }
      } else {
        const exit = document.exitFullscreen || (document as any).webkitExitFullscreen;
        if (exit) {
          exit.call(document).catch(() => {});
          if (iconExpand) iconExpand.style.display = 'block';
          if (iconCompress) iconCompress.style.display = 'none';
        }
      }
    };

    glFullscreenBtn?.addEventListener('click', toggleNativeFullscreen);

    let touchStartX = 0;
    const onTouchStart = (e: TouchEvent) => { touchStartX = e.touches[0].clientX; };
    const onTouchEnd = (e: TouchEvent) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) showNext();
        else showPrev();
      }
    };
    glBody?.addEventListener('touchstart', onTouchStart, { passive: true });
    glBody?.addEventListener('touchend', onTouchEnd, { passive: true });
    this.cleanupFns.push(() => {
      glBody?.removeEventListener('touchstart', onTouchStart);
      glBody?.removeEventListener('touchend', onTouchEnd);
    });

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = activeCards.indexOf(card);
        if (idx !== -1) openLightbox(idx);
      });
      card.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const idx = activeCards.indexOf(card);
          if (idx !== -1) openLightbox(idx);
        }
      });
    });

    glClose?.addEventListener('click', closeLightbox);
    glBackdrop?.addEventListener('click', closeLightbox);
    glNext?.addEventListener('click', showNext);
    glPrev?.addEventListener('click', showPrev);

    const onKey = (e: KeyboardEvent) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') showNext();
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'f' || e.key === 'F') toggleNativeFullscreen();
      else if (e.key === 'z' || e.key === 'Z') toggleZoom();
      else if (e.key === ' ' && cardIsVideo() && glVideo) {
        e.preventDefault();
        if (glVideo.paused) glVideo.play();
        else glVideo.pause();
      }
    };
    window.addEventListener('keydown', onKey);
    this.cleanupFns.push(() => window.removeEventListener('keydown', onKey));
  }

  private initShowcaseVideoScrubber(main: HTMLElement): void {
    const sectionEl = document.getElementById('showcase');
    const videoEl = document.getElementById('showcaseVideo') as HTMLVideoElement | null;
    if (!sectionEl || !videoEl) return;

    const isMobileDevice = () =>
      window.innerWidth <= 768 || ('ontouchstart' in window && window.innerWidth <= 1024);

    if (isMobileDevice()) {
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.play().catch(() => {});
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) videoEl.play().catch(() => {});
              else videoEl.pause();
            });
          },
          { root: main, threshold: 0.05 }
        );
        obs.observe(sectionEl);
        this.cleanupFns.push(() => obs.disconnect());
      }
      return;
    }

    videoEl.pause();
    let targetProgress = 0;
    let currentProgress = 0;
    let isSeeking = false;
    let isRendering = false;

    const applySeek = () => {
      if (!videoEl.duration || isSeeking) return;
      const targetTime = currentProgress * videoEl.duration;
      if (Math.abs(videoEl.currentTime - targetTime) > 0.015) {
        const anyVideo = videoEl as any;
        if (typeof anyVideo.fastSeek === 'function') anyVideo.fastSeek(targetTime);
        else videoEl.currentTime = targetTime;
      }
    };

    const onSeeking = () => { isSeeking = true; };
    const onSeeked = () => {
      isSeeking = false;
      applySeek();
    };
    videoEl.addEventListener('seeking', onSeeking);
    videoEl.addEventListener('seeked', onSeeked);
    this.cleanupFns.push(() => {
      videoEl.removeEventListener('seeking', onSeeking);
      videoEl.removeEventListener('seeked', onSeeked);
    });

    const renderLoop = () => {
      isRendering = false;
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0005) {
        currentProgress += diff * 0.35;
        requestRender();
      } else {
        currentProgress = targetProgress;
      }
      applySeek();
    };

    const requestRender = () => {
      if (isRendering) return;
      isRendering = true;
      requestAnimationFrame(renderLoop);
    };

    const onMainScroll = () => {
      const rect = sectionEl.getBoundingClientRect();
      const totalDist = rect.height - window.innerHeight;
      if (totalDist <= 0) return;
      targetProgress = Math.max(0, Math.min(1, -rect.top / totalDist));
      requestRender();
    };

    main.addEventListener('scroll', onMainScroll, { passive: true });
    this.cleanupFns.push(() => main.removeEventListener('scroll', onMainScroll));
    onMainScroll();
  }

  scrollToShowcase(): void {
    document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
  }

  toggleVideoAudio(): void {
    const video = document.getElementById('showcaseVideo') as HTMLVideoElement | null;
    if (!video) return;
    video.muted = !video.muted;
    this.isVideoMuted.set(video.muted);
  }

  ngOnDestroy(): void {
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
