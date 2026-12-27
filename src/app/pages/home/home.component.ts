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
  video?: string;
  alt: string;
  brief: string;
  syllabus: string[];
}

interface StoryBeat {
  index: string;
  label: string;
  lead?: string;
  paragraphs: string[];
}

interface TestimonialSection {
  index: string;
  title: string;
  paragraphs: string[];
}

interface TestimonialSpec {
  id: string;
  index: string;
  badge: string;
  name: string;
  role: string;
  organization: string;
  location: string;
  programTag: string;
  pullQuote: string;
  highlights: Array<{ label: string; value: string }>;
  sections: TestimonialSection[];
  collapsedSectionCount?: number;
  website?: string;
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

  /** Feature flag: show verified alumni testimonials alongside studio credentials. */
  readonly SHOW_TESTIMONIALS = true;

  isVideoMuted = signal<boolean>(true);
  activeDiscipline = signal<number>(0);
  disciplineDirection = signal<'down' | 'up'>('down');
  failedDisciplineVideos = signal<Record<string, boolean>>({});
  expandedTestimonials = signal<Record<string, boolean>>({});

  readonly storyPillars: Array<{ index: string; label: string; detail: string }> = [
    {
      index: '01 / TRAVELLER I',
      label: 'The Client',
      detail: 'Comes with a feeling more than a plan — searching for a place to settle.',
    },
    {
      index: '02 / TRAVELLER II',
      label: 'The Designer',
      detail: 'Carries skills, tools, and experience — without pretending to know the destination first.',
    },
    {
      index: '03 / BASECAMP',
      label: 'The Studio',
      detail: 'Where uncertainty turns into direction, and clay becomes form.',
    },
  ];

  readonly storyBeats: StoryBeat[] = [
    {
      index: '01',
      label: 'THE FIRST TRAVELLER · THE CLIENT',
      paragraphs: [
        "The first is the client. They come with a feeling more than a plan: something needs to change, something new needs to exist. They can't yet say where the journey begins or where it should end. They've wandered through ideas, references and half-formed sketches without finding a place to settle.",
      ],
    },
    {
      index: '02',
      label: 'THE SECOND TRAVELLER · THE DESIGNER',
      paragraphs: [
        "The second is the designer. They may look like a guide, but at the start they're also a wanderer. A designer doesn't know the answer before hearing the question. They carry skills, tools and experience, but not a destination.",
      ],
    },
    {
      index: '03',
      label: 'MOVING ALONE',
      paragraphs: [
        "Those are the two nomads. For a while each of them moves alone, from place to place and thought to thought, looking for something they can't yet name.",
      ],
    },
    {
      index: '04',
      label: 'MEETING IN THE STUDIO',
      lead: 'Then they meet in the studio.',
      paragraphs: [
        "Here the client shares their problem statement, which is often messy, honest and incomplete. The designer listens, asks questions, sketches and models. Together they start mapping the land: what the problem really is, who it's for, and what a good ending looks like. Slowly the wandering turns into direction.",
      ],
    },
    {
      index: '05',
      label: 'SETTING UP CAMP',
      paragraphs: [
        "The studio is where the nomads set up camp. It's where uncertainty becomes clarity, clay becomes form and a problem becomes a solution. They never pretend to know the way at the start. They find it together.",
      ],
    },
  ];

  readonly testimonials: TestimonialSpec[] = [
    {
      id: 'graham-mitchell',
      index: '01',
      badge: 'OEM STUDIO ALUMNI · UK TO CZECHIA',
      name: 'Graham Mitchell',
      role: 'Automotive Clay Modeller (Exteriors)',
      organization: 'Skoda Auto Design',
      location: 'Cesana, Mlada Boleslav, Czechia',
      programTag: 'PUNE CLAY PROGRAMME',
      website: 'https://www.projekt01.co.uk',
      pullQuote:
        'If I were to summarise where the true value lies in Don Sir’s teachings, it is simply that he taught me how to think.',
      highlights: [
        {
          label: 'STUDIO ROLE',
          value: 'Exterior full-scale physical clay modeller in a ~10-modeller team at Skoda Auto Design',
        },
        {
          label: 'JOURNEY',
          value: 'Travelled from the UK to Pune to train under Don Koren’s custom-built curriculum',
        },
        {
          label: 'CORE VALUE',
          value: '3D problem-solving mindset, surface continuity discipline & designer collaboration',
        },
      ],
      collapsedSectionCount: 2,
      sections: [
        {
          index: '01',
          title: 'Journey to an OEM Car Studio',
          paragraphs: [
            'Hello, my name is Graham Mitchell and I am an Automotive Clay Modeller from the UK.',
            'I am currently working at Skoda Auto Design, which is in Czech Republic. I am one of the clay modellers developing full-scale physical properties in the design studio. I work on exteriors, and there are approximately 10 modellers who make up the team in this department.',
            'I enjoy my work very much. For me it is a dream job. I had a strong desire to do this for a long time before I eventually got my opportunity to join an OEM car studio. I get to work alongside such interesting and capable people. The team is made up of some incredibly talented modellers with an overwhelming amount of industry experience and knowledge. I consider each working day to be a privilege to work alongside them. The journey to get to this point has been filled with many great stories and memories, but also not without its many challenges and hard work.',
          ],
        },
        {
          index: '02',
          title: 'Joining Don Koren’s Pune Programme',
          paragraphs: [
            'I am very thankful to have met Don Koren. He encouraged me on a number of occasions to keep going and persist in pursuing my goals, even at times when the biggest possible obstacles were telling me that it is probably time to quit.',
            'That is why I can say, that one of my best experiences along the way came to me when I was offered an opportunity to travel to Pune and join the programme. The programme that was not only originally founded, but entirely created and developed by Don Koren.',
            'It was during this time that I really started to develop in areas I had not even realised I needed — areas that were really going to help me to become an Automotive Clay Modeller.',
            'This not only made for an incredibly positive experience, but when I look back at each of the learning processes that he took me through, I consider it an invaluable investment that has paid off repeatedly. It has already given me so much, and continues to give daily as I progress my career in the automotive design field.',
          ],
        },
        {
          index: '03',
          title: 'Curriculum & Learning How to Think',
          paragraphs: [
            "I had some limited practical knowledge and ability from previous courses and workplace experiences in the UK before I met Don Sir. This may have been seen as some advantage by my batch mates, but it really was small, if any at all. As soon as he revealed his curriculum, his methods, his own work and past projects, and the standard of his previous student's work, I knew immediately there was going to be so much to gain. I wanted to sign up right away!",
            'There are so many lessons and learnings. Many collective, and as many individual. It was such a wonderfully involving and personal experience. Far too many examples to speak of in detail. However, if I were to summarise where the true value lies in Don Sir’s teachings, it is simply that he taught me how to think!',
            'Of course, many hours of practice and exploration day after day will give an individual a finely tuned and accomplished skill set. Skill with their hands, their tools, and their eyes. Undoubtedly this is more than just essential, it is necessary. But it is the thought processes both before and during the working methods that gives an individual the power to create viable 3-dimensional solutions. Solutions that prove the theory. Solutions that work!',
          ],
        },
        {
          index: '04',
          title: 'Surface Resolution & Industry Collaboration',
          paragraphs: [
            'From early concepts to developed ideas, the continuation involves the resolving of issues, inevitably found when connecting and fine tuning the surfaces. Once this understanding gets combined with the patience and endurance required to keep persisting towards the arrival of a credible outcome, you then have the beginnings of a good modeller. A good modeller will help the designer explore new design directions, whilst remaining faithful to the design intent and the design language. This is where you will find the value in Don Sir’s course.',
            'Don Sir’s curriculum for me was not simply just to take a new candidate and produce a capable modeller, who can go ahead and model whatever it may be that is asked of them. In fact, his course was founded on the very notion that the world needs modellers who know how to think in a certain way. Therefore, once a candidate’s transition into industry begins, they can provide the best designers with a modeller who is a very powerful tool — an integral and invaluable extension of the design process.',
            'In industry, clay modelling is a hugely collaborative practice. It is important to understand this. By learning in the way Don Sir teaches, the further you progress, the further your realisation becomes cemented that you are not only learning to model clay, but you are also learning how to think. In design, it is within this great thinking that we achieve the great outcomes.',
          ],
        },
      ],
    },
    {
      id: 'omkar-sunil-salunke',
      index: '02',
      badge: 'MITID ALUMNI · AUTOMOTIVE DESIGN',
      name: 'Omkar Sunil Salunke',
      role: 'Automotive Designer',
      organization: 'MIT Institute of Design (MITID) Alumni',
      location: 'Pune, India',
      programTag: 'CLAY MODELLING & PROPORTIONS',
      pullQuote:
        'His teaching helped us understand design proportions, surface development, character lines, and translating design sketches into physical 3D models.',
      highlights: [
        {
          label: 'INSTITUTION',
          value: 'MIT Institute of Design (MITID)',
        },
        {
          label: 'DISCIPLINE',
          value: 'Proportions, volume creation, form exploration & character line execution',
        },
        {
          label: 'OUTCOME',
          value: 'Strong professional foundation in automotive aesthetics & model-making craft',
        },
      ],
      sections: [
        {
          index: '01',
          title: 'Design Foundation at MITID',
          paragraphs: [
            'I had the opportunity to learn automotive design clay modelling from Don Sir during my days at MIT Institute of Design. His guidance played an important role in developing my understanding of automotive design and professional model-making techniques.',
            'His teaching helped us to understand design proportions, surface development, volume creation, form exploration, character lines, and the importance of translating design sketches into physical 3D models.',
            'His knowledge of automotive aesthetics, attention to detail, and practical approach to clay modelling gave me a strong foundation in understanding the complete design development process. His guidance helped me improve my observation, creativity, craftsmanship, and overall approach towards automotive design.',
          ],
        },
        {
          index: '02',
          title: 'Continuing Industry Value',
          paragraphs: [
            'The knowledge and techniques I learned from him during my MITID days continue to be valuable in my professional journey in the automotive design industry.',
            'Thank you, Don Sir, for your guidance and for sharing your knowledge, experience, and passion for automotive design and clay modelling.',
          ],
        },
      ],
    },
  ];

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
      image: '/images/gallery/work-03.jpg',
      alt: 'Full-size clay scooter model on a coordinate grid bench with height gauge in the 2NOMADS studio',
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
      video: '/media/scan-video.mp4',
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
  private academyMainEl: HTMLElement | null = null;
  private academyProgrammaticScroll: {
    index: number;
    targetTop: number;
    expiresAt: number;
  } | null = null;
  private academyInView = true;

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.initPageInteractions();

    this.route.fragment.subscribe((frag) => {
      if (!frag) return;
      if (frag in this.disciplineIndexByFragment) {
        const idx = this.disciplineIndexByFragment[frag];
        setTimeout(() => this.scrollToDiscipline(idx), 120);
        setTimeout(() => this.scrollToDiscipline(idx), 360);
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
        this.scrollToDiscipline(this.disciplineIndexByFragment[id]);
      }
    };
    window.addEventListener('atelier:discipline', onDisciplineEvent);
    this.cleanupFns.push(() => window.removeEventListener('atelier:discipline', onDisciplineEvent));
  }

  hasDisciplineVideo(d: DisciplineSpec): boolean {
    return Boolean(d.video && !this.failedDisciplineVideos()[d.id]);
  }

  onDisciplineVideoError(id: string): void {
    this.failedDisciplineVideos.update((prev) => ({ ...prev, [id]: true }));
  }

  setDiscipline(index: number): void {
    this.scrollToDiscipline(index);
  }

  private prefersReducedMotion(): boolean {
    return (
      this.isBrowser &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private activateDiscipline(index: number): void {
    const clamped = Math.max(0, Math.min(this.disciplines.length - 1, index));
    const current = this.activeDiscipline();
    if (clamped !== current) {
      this.disciplineDirection.set(clamped > current ? 'down' : 'up');
      this.activeDiscipline.set(clamped);
    }
    if (this.isBrowser) {
      requestAnimationFrame(() => this.syncDisciplineVideos(clamped));
    }
  }

  private syncDisciplineVideos(activeIdx: number): void {
    const academy = document.getElementById('academy');
    if (!academy) return;

    const isDesktop = window.innerWidth > 980;
    const videos = [...academy.querySelectorAll('video.aca-panel-video')] as HTMLVideoElement[];

    videos.forEach((video) => {
      const inMobileSlot = Boolean(video.closest('.aca-mobile-detail'));
      const slotVisible = isDesktop ? !inMobileSlot : inMobileSlot;
      const slide = video.closest('[data-discipline-idx]');
      const idx = slide ? Number(slide.getAttribute('data-discipline-idx')) : -1;

      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;

      if (slotVisible && idx === activeIdx && (this.academyInView || !isDesktop)) {
        if (video.paused) {
          video.play().catch(() => {});
        }
      } else if (!video.paused) {
        video.pause();
      }
    });
  }

  private scrollToDiscipline(index: number): void {
    const clamped = Math.max(0, Math.min(this.disciplines.length - 1, index));
    this.activateDiscipline(clamped);

    const section = document.getElementById('academy');
    if (!section) return;

    if (window.innerWidth <= 980 || this.prefersReducedMotion()) {
      const targetEl =
        (section.querySelector(`.aca-nav-row[data-discipline-idx="${clamped}"]`) as HTMLElement | null) ||
        section;
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const main = this.academyMainEl || document.getElementById('main');
    const useMain = Boolean(main && main.scrollHeight > main.clientHeight + 2);
    const viewportHeight = useMain && main ? main.clientHeight : window.innerHeight;
    const rect = section.getBoundingClientRect();
    const totalDist = rect.height - viewportHeight;

    if (totalDist <= 20) {
      section.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const total = this.disciplines.length;
    const stepCenterProgress = clamped === 0 ? 0.04 : (clamped + 0.5) / total;
    const currentScrollTop = useMain && main ? main.scrollTop : window.scrollY;
    const targetTop = Math.max(0, currentScrollTop + rect.top + stepCenterProgress * totalDist);

    section.style.setProperty('--aca-progress', stepCenterProgress.toFixed(4));
    section.style.setProperty('--aca-step-progress', '0.5');

    this.academyProgrammaticScroll = {
      index: clamped,
      targetTop,
      expiresAt: performance.now() + 950,
    };

    if (useMain && main) {
      main.scrollTo({ top: targetTop, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }

  isTestimonialExpanded(id: string): boolean {
    return !!this.expandedTestimonials()[id];
  }

  toggleTestimonial(id: string): void {
    this.expandedTestimonials.update((state) => ({
      ...state,
      [id]: !state[id],
    }));
  }

  visibleSections(t: TestimonialSpec): TestimonialSection[] {
    if (!t.collapsedSectionCount || this.isTestimonialExpanded(t.id)) {
      return t.sections;
    }
    return t.sections.slice(0, t.collapsedSectionCount);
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

    this.initAcademyScrollShowcase(main);
    this.initGallerySystem(main);
    this.initShowcaseVideoScrubber(main);
    this.initClayScrollShowcase(main);
  }

  /**
   * Scroll-driven Academy Curriculum stepper:
   * - Pins the split-screen curriculum showcase on desktop viewports while
   *   scrubbing cleanly forward and backward across 01..05 as #main scrolls.
   * - Coordinates programmatic click/deep-link scrolls without intermediate flash
   *   and keeps scanning video playback synced to the active slide.
   */
  private initAcademyScrollShowcase(main: HTMLElement): void {
    const section = document.getElementById('academy');
    if (!section) return;

    this.academyMainEl = main;

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          this.academyInView = entries.some((entry) => entry.isIntersecting);
          this.syncDisciplineVideos(this.activeDiscipline());
        },
        { root: main, threshold: 0.02 }
      );
      obs.observe(section);
      this.cleanupFns.push(() => obs.disconnect());
    }

    const cancelProgrammatic = () => {
      this.academyProgrammaticScroll = null;
    };
    window.addEventListener('wheel', cancelProgrammatic, { passive: true });
    window.addEventListener('touchstart', cancelProgrammatic, { passive: true });
    this.cleanupFns.push(() => {
      window.removeEventListener('wheel', cancelProgrammatic);
      window.removeEventListener('touchstart', cancelProgrammatic);
    });

    let rafPending = false;
    const updateFromScroll = () => {
      rafPending = false;

      if (window.innerWidth <= 980 || this.prefersReducedMotion()) {
        section.style.removeProperty('--aca-progress');
        section.style.setProperty('--aca-step-progress', '1');
        this.syncDisciplineVideos(this.activeDiscipline());
        return;
      }

      const useMain = main.scrollHeight > main.clientHeight + 2;
      const viewportHeight = useMain ? main.clientHeight : window.innerHeight;
      const currentTop = useMain ? main.scrollTop : window.scrollY;
      const rect = section.getBoundingClientRect();
      const totalDist = rect.height - viewportHeight;
      if (totalDist <= 20) return;

      const rawProgress = Math.max(0, Math.min(1, -rect.top / totalDist));
      section.style.setProperty('--aca-progress', rawProgress.toFixed(4));

      const prog = this.academyProgrammaticScroll;
      if (prog) {
        if (performance.now() < prog.expiresAt && Math.abs(currentTop - prog.targetTop) > 6) {
          this.activateDiscipline(prog.index);
          return;
        }
        this.academyProgrammaticScroll = null;
      }

      const total = this.disciplines.length;
      const scaled = rawProgress * total;
      const nextIdx = Math.min(total - 1, Math.max(0, Math.floor(scaled)));
      const stepProgress = rawProgress >= 1 ? 1 : Math.max(0, Math.min(1, scaled - nextIdx));

      section.style.setProperty('--aca-step-progress', stepProgress.toFixed(4));
      this.activateDiscipline(nextIdx);
    };

    const scheduleUpdate = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(updateFromScroll);
    };

    main.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    this.cleanupFns.push(() => {
      main.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    });

    updateFromScroll();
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
    const callouts = [...document.querySelectorAll('.oem-callout-item')] as HTMLElement[];

    if (!showcase) return;

    const prefersReducedMotion = this.prefersReducedMotion();
    const isMobile = () => window.innerWidth <= 768;

    let targetProgress = 0;
    let currentProgress = 0;
    let targetEnter = 1;
    let currentEnter = 1;
    let videoReady = false;
    let isSeeking = false;
    let seekStartedAt = 0;

    const applyVideoSeek = () => {
      if (!videoEl || !videoReady || !videoEl.duration || isMobile() || prefersReducedMotion) {
        return;
      }
      if ((isSeeking || videoEl.seeking) && performance.now() - seekStartedAt < 60) {
        return;
      }
      const targetTime = Math.max(0, Math.min(videoEl.duration - 0.01, currentProgress * videoEl.duration));
      if (Math.abs(videoEl.currentTime - targetTime) > 0.008) {
        isSeeking = true;
        seekStartedAt = performance.now();
        videoEl.currentTime = targetTime;
      }
    };

    if (videoEl) {
      const markReady = () => {
        if (videoEl.readyState >= 2 && isFinite(videoEl.duration) && videoEl.duration > 0) {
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
      } else if (videoEl.readyState >= 2) {
        markReady();
      }

      videoEl.addEventListener('loadedmetadata', markReady);
      videoEl.addEventListener('loadeddata', markReady);
      videoEl.addEventListener('canplay', markReady);
      videoEl.addEventListener('error', markFallback);
      this.cleanupFns.push(() => {
        videoEl.removeEventListener('loadedmetadata', markReady);
        videoEl.removeEventListener('loadeddata', markReady);
        videoEl.removeEventListener('canplay', markReady);
        videoEl.removeEventListener('error', markFallback);
      });
    }

    const updateUI = (progress: number, enterProgress: number) => {
      showcase.style.setProperty('--scrub-progress', progress.toFixed(4));
      showcase.style.setProperty('--enter-progress', enterProgress.toFixed(4));
      const activeIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      callouts.forEach((el, idx) => el.classList.toggle('is-active', idx === activeIdx));
    };

    updateUI(0, 1);

    if (prefersReducedMotion || isMobile()) {
      if (prefersReducedMotion || !videoReady) {
        showcase.classList.add('fallback-mode');
      }
      if (videoEl && !prefersReducedMotion) {
        videoEl.muted = true;
        videoEl.defaultMuted = true;
        videoEl.loop = true;
        if ('IntersectionObserver' in window) {
          const mobileObs = new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                videoEl.play().catch(() => {});
              } else {
                videoEl.pause();
              }
            },
            { root: main, threshold: 0.05 }
          );
          mobileObs.observe(showcase);
          this.cleanupFns.push(() => mobileObs.disconnect());
        } else {
          videoEl.play().catch(() => {});
        }
      }
      return;
    }

    let rafPending = false;

    const onSeeking = () => {
      isSeeking = true;
      seekStartedAt = performance.now();
    };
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
      const diffScrub = targetProgress - currentProgress;
      const diffEnter = targetEnter - currentEnter;
      let needsNext = false;

      if (Math.abs(diffScrub) > 0.0005) {
        const step = Math.abs(diffScrub) > 0.35 ? 0.65 : 0.38;
        currentProgress += diffScrub * step;
        needsNext = true;
      } else {
        currentProgress = targetProgress;
      }

      if (Math.abs(diffEnter) > 0.0005) {
        currentEnter += diffEnter * 0.38;
        needsNext = true;
      } else {
        currentEnter = targetEnter;
      }

      updateUI(currentProgress, currentEnter);
      applyVideoSeek();

      if (needsNext) {
        rafPending = true;
        requestAnimationFrame(render);
      }
    };

    const scheduleRender = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(render);
    };

    const onScroll = () => {
      const useMain = main.scrollHeight > main.clientHeight + 2;
      const viewportHeight = useMain ? main.clientHeight : window.innerHeight;
      const rect = showcase.getBoundingClientRect();
      const totalDist = rect.height - viewportHeight;
      if (totalDist <= 0 || viewportHeight <= 0) return;

      targetEnter = Math.max(0, Math.min(1, 1 - rect.top / viewportHeight));
      targetProgress = Math.max(0, Math.min(1, -rect.top / totalDist));

      if (rect.bottom >= -150 && rect.top <= viewportHeight + 150) {
        if (videoEl && videoEl.networkState === HTMLMediaElement.NETWORK_EMPTY) {
          videoEl.load();
        }
        scheduleRender();
      } else {
        currentProgress = targetProgress;
        currentEnter = targetEnter;
        updateUI(currentProgress, currentEnter);
        applyVideoSeek();
      }
    };

    main.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    this.cleanupFns.push(() => {
      main.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    });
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
