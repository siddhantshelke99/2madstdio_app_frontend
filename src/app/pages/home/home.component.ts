import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { HeaderComponent } from '../../components/header/header.component';
import { InquiryComponent } from '../../components/inquiry/inquiry.component';
import { ScrollMotion, VideoScrubber, between, clamp01 } from '../../motion/scroll-motion';

interface DisciplineSpec {
  id: string;
  title: string;
  duration: string;
  image: string;
  video?: string;
  alt: string;
  brief: string;
  syllabus: string[];
}

interface StoryBeat {
  label: string;
  side: 'left' | 'right';
  lead?: string;
  paragraphs: string[];
}

interface TestimonialSpec {
  id: string;
  name: string;
  role: string;
  organization: string;
  location: string;
  pullQuote: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
  website?: string;
}

interface WorkSpec {
  title: string;
  kind: string;
  description: string;
  image: string;
  alt: string;
  /** Card width divided by its height. */
  ratio: number;
  video?: string;
}

/** Below this width the pinned and sideways sections become normal stacked content. */
const DESKTOP = '(min-width: 981px)';

/** Vertical scroll spent per pixel of sideways travel in the work strip. */
const WORK_SCROLL_RATIO = 0.6;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule, HeaderComponent, FooterComponent, InquiryComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly lightbox = viewChild.required<ElementRef<HTMLDialogElement>>('lightbox');

  readonly wordmark = [...'2NOMADS'];
  readonly statementWords =
    '2NOMADS is a transportation design studio based in Pune, founded by R Donshong Koren: automobile designer, clay modeller and educator, and former Head of the Transportation Design Department in Canada.'.split(
      ' '
    );

  readonly activeDiscipline = signal(0);
  readonly expandedTestimonials = signal<Record<string, boolean>>({});
  readonly openedWork = signal<WorkSpec | null>(null);

  readonly storyBeats: StoryBeat[] = [
    {
      label: 'The client',
      side: 'left',
      paragraphs: [
        "The first is the client. They come with a feeling more than a plan: something needs to change, something new needs to exist. They can't yet say where the journey begins or where it should end. They've wandered through ideas, references and half-formed sketches without finding a place to settle.",
      ],
    },
    {
      label: 'The designer',
      side: 'right',
      paragraphs: [
        "The second is the designer. They may look like a guide, but at the start they're also a wanderer. A designer doesn't know the answer before hearing the question. They carry skills, tools and experience, but not a destination.",
      ],
    },
    {
      label: 'Moving alone',
      side: 'left',
      paragraphs: [
        "Those are the two nomads. For a while each of them moves alone, from place to place and thought to thought, looking for something they can't yet name.",
      ],
    },
    {
      label: 'Meeting in the studio',
      side: 'right',
      lead: 'Then they meet in the studio.',
      paragraphs: [
        "Here the client shares their problem statement, which is often messy, honest and incomplete. The designer listens, asks questions, sketches and models. Together they start mapping the land: what the problem really is, who it's for, and what a good ending looks like. Slowly the wandering turns into direction.",
      ],
    },
    {
      label: 'Setting up camp',
      side: 'left',
      paragraphs: [
        "The studio is where the nomads set up camp. It's where uncertainty becomes clarity, clay becomes form and a problem becomes a solution. They never pretend to know the way at the start. They find it together.",
      ],
    },
  ];

  readonly testimonials: TestimonialSpec[] = [
    {
      id: 'graham-mitchell',
      name: 'Graham Mitchell',
      role: 'Automotive Clay Modeller (Exteriors)',
      organization: 'Skoda Auto Design',
      location: 'Cesana, Mlada Boleslav, Czechia',
      website: 'https://www.projekt01.co.uk',
      pullQuote:
        'If I were to summarise where the true value lies in Don Sir’s teachings, it is simply that he taught me how to think.',
      sections: [
        {
          title: 'Journey to an OEM Car Studio',
          paragraphs: [
            'Hello, my name is Graham Mitchell and I am an Automotive Clay Modeller from the UK.',
            'I am currently working at Skoda Auto Design, which is in Czech Republic. I am one of the clay modellers developing full-scale physical properties in the design studio. I work on exteriors, and there are approximately 10 modellers who make up the team in this department.',
            'I enjoy my work very much. For me it is a dream job. I had a strong desire to do this for a long time before I eventually got my opportunity to join an OEM car studio. I get to work alongside such interesting and capable people. The team is made up of some incredibly talented modellers with an overwhelming amount of industry experience and knowledge. I consider each working day to be a privilege to work alongside them. The journey to get to this point has been filled with many great stories and memories, but also not without its many challenges and hard work.',
          ],
        },
        {
          title: 'Joining Don Koren’s Pune Programme',
          paragraphs: [
            'I am very thankful to have met Don Koren. He encouraged me on a number of occasions to keep going and persist in pursuing my goals, even at times when the biggest possible obstacles were telling me that it is probably time to quit.',
            'That is why I can say, that one of my best experiences along the way came to me when I was offered an opportunity to travel to Pune and join the programme. The programme that was not only originally founded, but entirely created and developed by Don Koren.',
            'It was during this time that I really started to develop in areas I had not even realised I needed — areas that were really going to help me to become an Automotive Clay Modeller.',
            'This not only made for an incredibly positive experience, but when I look back at each of the learning processes that he took me through, I consider it an invaluable investment that has paid off repeatedly. It has already given me so much, and continues to give daily as I progress my career in the automotive design field.',
          ],
        },
        {
          title: 'Curriculum & Learning How to Think',
          paragraphs: [
            "I had some limited practical knowledge and ability from previous courses and workplace experiences in the UK before I met Don Sir. This may have been seen as some advantage by my batch mates, but it really was small, if any at all. As soon as he revealed his curriculum, his methods, his own work and past projects, and the standard of his previous student's work, I knew immediately there was going to be so much to gain. I wanted to sign up right away!",
            'There are so many lessons and learnings. Many collective, and as many individual. It was such a wonderfully involving and personal experience. Far too many examples to speak of in detail. However, if I were to summarise where the true value lies in Don Sir’s teachings, it is simply that he taught me how to think!',
            'Of course, many hours of practice and exploration day after day will give an individual a finely tuned and accomplished skill set. Skill with their hands, their tools, and their eyes. Undoubtedly this is more than just essential, it is necessary. But it is the thought processes both before and during the working methods that gives an individual the power to create viable 3-dimensional solutions. Solutions that prove the theory. Solutions that work!',
          ],
        },
        {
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
      name: 'Omkar Sunil Salunke',
      role: 'Automotive Designer',
      organization: 'MIT Institute of Design (MITID) Alumni',
      location: 'Pune, India',
      pullQuote:
        'His teaching helped us understand design proportions, surface development, character lines, and translating design sketches into physical 3D models.',
      sections: [
        {
          title: 'Design Foundation at MITID',
          paragraphs: [
            'I had the opportunity to learn automotive design clay modelling from Don Sir during my days at MIT Institute of Design. His guidance played an important role in developing my understanding of automotive design and professional model-making techniques.',
            'His teaching helped us to understand design proportions, surface development, volume creation, form exploration, character lines, and the importance of translating design sketches into physical 3D models.',
            'His knowledge of automotive aesthetics, attention to detail, and practical approach to clay modelling gave me a strong foundation in understanding the complete design development process. His guidance helped me improve my observation, creativity, craftsmanship, and overall approach towards automotive design.',
          ],
        },
        {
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
      title: 'Transportation Design',
      duration: '12 weeks',
      image: '/images/home/sketch.webp',
      alt: 'Automotive concept sketch by R. Donshong Koren',
      brief:
        'Learn how a vehicle is born, from research and package hardpoints to hand sketching, proportion and KeyShot rendering on real studio briefs.',
      syllabus: [
        'Research and concept thinking',
        'Sketching and proportion hardpoints',
        'Digital KeyShot rendering',
        'OEM design presentation formats',
      ],
    },
    {
      id: 'clay-modelling',
      title: 'Clay Modelling',
      duration: '8 weeks',
      image: '/images/work/clay-scooter-on-grid-bench.webp',
      alt: 'Clay scooter model on a grid bench in front of its full-size drawing, with a height gauge and modelling tools',
      brief:
        'The craft at the heart of automotive styling: steel armatures, industrial Chavant clay, traditional slicks and rakes, and reading highlights under studio light.',
      syllabus: [
        'Steel armature and foam build-up',
        'Traditional clay rakes and slicks',
        'Surface and highlight reading',
        'Scale 1:4 to full-size 1:1 models',
      ],
    },
    {
      id: 'digital-sculpting',
      title: 'Digital Sculpting',
      duration: '10 weeks',
      image: '/images/work/studio-16.webp',
      alt: 'Digital sculpting workstation in the 2NOMADS studio',
      brief:
        'Sculpt volume on screen with the same surface intuition you learn in clay, and develop G2/G3 continuous geometry ready for CNC milling, 3D printing or visualization.',
      syllabus: [
        'Class-A NURBS surface development',
        'Alias and Sub-D form refinement',
        'Calibrated CGI visualization',
        'CAM prep for milling and 3D printing',
      ],
    },
    {
      id: 'scanning',
      title: 'Scanning',
      duration: '4 weeks',
      image: '/media/scan-poster.jpg',
      video: '/media/scan-video.mp4',
      alt: 'Blue-light 3D scanning of a clay scooter model',
      brief:
        'Connect the physical model and the CAD data. Capture full-size clay in 3D, clean up point clouds, and reverse-engineer clean surfaces back into engineering.',
      syllabus: [
        'Optical blue-light scanning workflow',
        'Dense point cloud and mesh cleanup',
        'Clay-to-digital transfer',
        'Reverse engineering surface basics',
      ],
    },
    {
      id: 'prototype',
      title: 'Show and Working Prototypes',
      duration: '12 weeks',
      image: '/images/work/shelby-cobra-from-above.webp',
      alt: 'Blue Shelby Cobra 427 prototype seen from above',
      brief:
        'Turn approved forms into road-going hardware: pattern tooling, FRP composite layups, exhibition finishing and running EV chassis fabrication.',
      syllabus: [
        'Hard modelling, patterns and tooling',
        'FRP composite layup and show finish',
        'Motor show prototype assembly',
        'Working EV and ICE running build',
      ],
    },
  ];

  readonly works: WorkSpec[] = [
    {
      title: 'BSA Bobber 350',
      kind: 'Show prototype for Classic Legends',
      description:
        'Running prototype built for Classic Legends with inverted forks, hand-sculpted tank and custom tail finish.',
      image: '/images/work/bsa-bobber-350-show.webp',
      alt: 'BSA Bobber 350 show prototype built for Classic Legends',
      ratio: 1.34,
      video: '/images/gallery/bsa-bobber-showcase.mp4',
    },
    {
      title: 'Kapil Dev visits the studio',
      kind: 'Clay review',
      description:
        'Indian cricket icon Kapil Dev visits the studio to inspect passenger car proportions on the coordinate measuring bench.',
      image: '/images/work/kapil-dev-clay-car-review.webp',
      alt: 'Kapil Dev and automotive styling directors inspecting a clay car model',
      ratio: 1.2,
    },
    {
      title: 'Full-scale clay DB11',
      kind: '1:1 clay model',
      description:
        'Automotive modellers refining compound shoulder highlights on a 1:1 DB11 under calibrated studio light.',
      image: '/images/work/full-scale-clay-coupe-studio.webp',
      alt: 'Modellers hand-sculpting a full-scale clay sports coupe',
      ratio: 1.75,
    },
    {
      title: 'Shelby Cobra 427',
      kind: '1:1 prototype',
      description:
        'Full-scale physical build and coachbuilt panel assembly in the Pune studio alongside engineering students.',
      image: '/images/work/shelby-cobra-assembly-team.webp',
      alt: '1:1 Shelby Cobra 427 and the team assembling it at 2NOMADS',
      ratio: 1.5,
    },
    {
      title: 'Maxi EV Scooter',
      kind: 'In-house electric vehicle',
      description:
        'In-house electric maxi-scooter with a sculpted front fairing and trellis subframe, and the platform for the Season 01 student build.',
      image: '/images/work/oneaxi-electric-scooter-studio.webp',
      alt: 'Maxi electric scooter, the in-house studio prototype',
      ratio: 1.9,
    },
    {
      title: 'New JAWA 42',
      kind: 'Working custom for Classic Legends',
      description:
        'Hand-formed fuel tank contours, lowered suspension stance, custom exhaust and satin military green livery.',
      image: '/images/work/jawa42-custom-profile.webp',
      alt: 'JAWA 42 with a military green tank, side view',
      ratio: 1.34,
    },
  ];

  private motion: ScrollMotion | null = null;
  private readonly cleanupFns: Array<() => void> = [];
  /** While a click-driven scroll is running, the scroll position must not change the open course. */
  private courseLockUntil = 0;

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const main = document.getElementById('main');
    if (!main) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.motion = new ScrollMotion(main);

    this.initCourses(main, this.motion);
    this.initFilms(main, this.motion, reduced);
    this.initJourney(this.motion, reduced);
    this.initWorkStrip(main, this.motion, reduced);

    if (!reduced) {
      // Content is only hidden for its entrance once we know the script is running.
      this.host.nativeElement.classList.add('has-motion');
      this.motion.reveal(this.all('.rise'));
      this.initHero(this.motion);
      this.initStatement(this.motion);
      this.initParallax(this.motion);
    }

    this.initDeepLinks();
  }

  isTestimonialExpanded(id: string): boolean {
    return !!this.expandedTestimonials()[id];
  }

  toggleTestimonial(id: string): void {
    this.expandedTestimonials.update((state) => ({ ...state, [id]: !state[id] }));
  }

  scrollToDiscipline(index: number): void {
    this.setDiscipline(index);

    const track = this.one('#courseTrack');
    const main = document.getElementById('main');
    if (!track || !main) return;

    if (!window.matchMedia(DESKTOP).matches) {
      // Wait for the previous course to fold away before finding the new one.
      setTimeout(() => this.one(`#${this.disciplines[index].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 420);
      return;
    }

    const travel = track.offsetHeight - main.clientHeight;
    const step = (index + 0.5) / this.disciplines.length;
    this.courseLockUntil = performance.now() + 1100;
    main.scrollTo({
      top: main.scrollTop + track.getBoundingClientRect().top + travel * step,
      behavior: 'smooth',
    });
  }

  openWork(index: number): void {
    this.openedWork.set(this.works[index]);
    this.lightbox().nativeElement.showModal();
  }

  stepWork(delta: number): void {
    const current = this.openedWork();
    if (!current) return;
    const next = (this.works.indexOf(current) + delta + this.works.length) % this.works.length;
    this.openedWork.set(this.works[next]);
  }

  onViewerKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.stepWork(1);
    else if (event.key === 'ArrowLeft') this.stepWork(-1);
  }

  onViewerClick(event: MouseEvent): void {
    // A click on the dialog itself, not its content, is a click on the backdrop.
    if (event.target === this.lightbox().nativeElement) this.lightbox().nativeElement.close();
  }

  onViewerClosed(): void {
    this.openedWork.set(null);
  }

  ngOnDestroy(): void {
    this.motion?.destroy();
    this.cleanupFns.forEach((fn) => fn());
  }

  private one<T extends Element = HTMLElement>(selector: string): T | null {
    return this.host.nativeElement.querySelector<T>(selector);
  }

  private all(selector: string): HTMLElement[] {
    return [...this.host.nativeElement.querySelectorAll<HTMLElement>(selector)];
  }

  private listen<K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void): void {
    window.addEventListener(type, handler);
    this.cleanupFns.push(() => window.removeEventListener(type, handler));
  }

  private setDiscipline(index: number): void {
    if (index === this.activeDiscipline()) return;
    this.activeDiscipline.set(index);
    this.syncCourseVideo();
  }

  private syncCourseVideo(): void {
    const video = this.one<HTMLVideoElement>('.course-slide-video');
    if (!video) return;
    const active = this.disciplines[this.activeDiscipline()];
    if (active.video && window.matchMedia(DESKTOP).matches) video.play().catch(() => {});
    else video.pause();
  }

  /** Light moves across the bodywork with the pointer, the way modellers read a surface. */
  private initHero(motion: ScrollMotion): void {
    const hero = this.one('.hero');
    if (!hero) return;

    if (window.matchMedia('(hover: hover)').matches) {
      const onMove = (event: PointerEvent) => {
        hero.style.setProperty('--light-x', `${((event.clientX / window.innerWidth) * 100).toFixed(1)}%`);
      };
      hero.addEventListener('pointermove', onMove);
      this.cleanupFns.push(() => hero.removeEventListener('pointermove', onMove));
    }

    motion.track(this.one('.opening'), ({ top, viewport }) => {
      hero.style.setProperty('--leave', clamp01(-top / viewport).toFixed(3));
    });
  }

  private initFilms(main: HTMLElement, motion: ScrollMotion, reduced: boolean): void {
    const film = this.one('.film');
    const filmVideo = this.one<HTMLVideoElement>('#showcaseVideo');
    const machine = this.one('.machine');
    const machineVideo = this.one<HTMLVideoElement>('#clayScrollVideo');
    if (!film || !filmVideo || !machine || !machineVideo) return;

    const scrub = window.matchMedia(DESKTOP).matches && !reduced;
    const filmScrubber = scrub ? new VideoScrubber(filmVideo) : null;
    const machineScrubber = scrub ? new VideoScrubber(machineVideo) : null;
    this.cleanupFns.push(() => {
      filmScrubber?.destroy();
      machineScrubber?.destroy();
    });

    if (!reduced) {
      motion.track(film, ({ top, viewport, pinned }) => {
        const arrive = between(-top, -viewport * 0.7, viewport * 0.35);
        film.style.setProperty('--open', arrive.toFixed(3));
        film.style.setProperty('--title', between(pinned, 0.2, 0.6).toFixed(3));
        filmScrubber?.seek(pinned);
      });
      motion.track(machine, ({ top, viewport, pinned }) => {
        machine.style.setProperty('--open', between(-top, -viewport * 0.8, 0).toFixed(3));
        machineScrubber?.seek(pinned);
      });
    }

    // Phones cannot scrub video smoothly, so there the films simply play while visible.
    if (!scrub && !reduced) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) video.play().catch(() => {});
            else video.pause();
          }
        },
        { root: main, threshold: 0.1 }
      );
      observer.observe(filmVideo);
      observer.observe(machineVideo);
      this.cleanupFns.push(() => observer.disconnect());
    }
  }

  private initStatement(motion: ScrollMotion): void {
    const statement = this.one('.who-statement');
    const words = this.all('.who-statement .w');
    motion.track(statement, ({ top, height, viewport }) => {
      const read = between(viewport * 0.85 - top, 0, height + viewport * 0.35) * words.length;
      words.forEach((word, i) => word.style.setProperty('opacity', (0.2 + 0.8 * clamp01(read - i)).toFixed(2)));
    });
  }

  private initParallax(motion: ScrollMotion): void {
    for (const figure of this.all('.who-photo, .service figure')) {
      motion.track(figure, ({ through }) => figure.style.setProperty('--drift', (through - 0.5).toFixed(3)));
    }
  }

  /**
   * Draws the client's and the designer's paths in real pixels, so the lines stay crisp and
   * the travelling dots sit exactly on them. The two paths join level with the "meet" beat.
   */
  private initJourney(motion: ScrollMotion, reduced: boolean): void {
    const journey = this.one('#journey');
    const svg = this.one<SVGSVGElement>('.journey-lines');
    const meetBeat = this.one('.beat-meet h3');
    if (!journey || !svg || !meetBeat) return;

    const part = (name: string) => svg.querySelector<SVGElement>(`.journey-${name}`)!;
    const client = part('client');
    const designer = part('designer');
    const together = part('together');
    const camp = part('camp');
    const clientDot = part('dot-client');
    const designerDot = part('dot-designer');

    let width = 0;
    let height = 0;
    let meet = 0;

    /** Sideways distance from the centre line; fades to zero as the paths approach the studio. */
    const offset = (y: number, phase: number) => {
      const t = clamp01(y / meet);
      const reach = width * (width > 100 ? 0.46 : 0.42) * Math.pow(1 - t, 0.55);
      return reach * Math.sin(phase + t * Math.PI * 2.6);
    };
    const clientX = (y: number) => width / 2 + offset(y, -Math.PI / 2);
    const designerX = (y: number) => width / 2 + offset(y, Math.PI / 2 + 0.55);

    const draw = () => {
      width = svg.clientWidth;
      height = journey.clientHeight;
      meet = meetBeat.getBoundingClientRect().top - journey.getBoundingClientRect().top + meetBeat.clientHeight / 2;
      const trace = (x: (y: number) => number) => {
        let d = `M${x(0).toFixed(1)} 0`;
        for (let y = 8; y < meet; y += 8) d += `L${x(y).toFixed(1)} ${y}`;
        return `${d}L${width / 2} ${meet}`;
      };
      client.setAttribute('d', trace(clientX));
      designer.setAttribute('d', trace(designerX));
      together.setAttribute('d', `M${width / 2} ${meet}V${height}`);
      camp.setAttribute('cx', String(width / 2));
      camp.setAttribute('cy', String(meet));
    };

    const travel = (y: number) => {
      svg.style.setProperty('clip-path', `inset(-20px -20px ${Math.max(-20, height - y - 8).toFixed(1)}px -20px)`);
      const place = (dot: SVGElement, x: number) => {
        dot.setAttribute('cx', x.toFixed(1));
        dot.setAttribute('cy', Math.min(y, height).toFixed(1));
      };
      const met = y >= meet;
      place(clientDot, met ? width / 2 : clientX(y));
      place(designerDot, met ? width / 2 : designerX(y));
      svg.classList.toggle('has-met', met);
    };

    draw();
    const resize = new ResizeObserver(() => {
      draw();
      if (reduced) travel(height + 20);
      else motion.schedule();
    });
    resize.observe(journey);
    this.cleanupFns.push(() => resize.disconnect());

    if (reduced) travel(height + 20);
    else motion.track(journey, ({ top, viewport }) => travel(Math.max(0, viewport * 0.62 - top)));
  }

  private initCourses(main: HTMLElement, motion: ScrollMotion): void {
    const desktop = window.matchMedia(DESKTOP);
    motion.track(this.one('#courseTrack'), ({ pinned, top, height, viewport }) => {
      if (!desktop.matches || performance.now() < this.courseLockUntil) return;
      if (top > viewport || top < -height) return;
      const last = this.disciplines.length - 1;
      this.setDiscipline(Math.min(last, Math.floor(pinned * this.disciplines.length)));
    });

    const onChange = () => this.syncCourseVideo();
    desktop.addEventListener('change', onChange);
    this.cleanupFns.push(() => desktop.removeEventListener('change', onChange));

    // Taking over with the wheel or a finger ends the click-driven scroll at once.
    const release = () => (this.courseLockUntil = 0);
    main.addEventListener('wheel', release, { passive: true });
    main.addEventListener('touchstart', release, { passive: true });
    this.cleanupFns.push(() => {
      main.removeEventListener('wheel', release);
      main.removeEventListener('touchstart', release);
    });
  }

  private initWorkStrip(main: HTMLElement, motion: ScrollMotion, reduced: boolean): void {
    const section = this.one('.work');
    const strip = this.one('#workStrip');
    if (!section || !strip || reduced) return;

    const desktop = window.matchMedia(DESKTOP);
    let overflow = 0;

    const size = () => {
      const pinned = desktop.matches;
      section.classList.toggle('is-pinned', pinned);
      overflow = pinned ? Math.max(0, strip.scrollWidth - main.clientWidth) : 0;
      // The strip moves faster than the wheel, so the section stays a comfortable length.
      section.style.height = pinned ? `${main.clientHeight + overflow * WORK_SCROLL_RATIO}px` : '';
      if (!pinned) strip.style.transform = '';
      motion.schedule();
    };
    size();
    const resize = new ResizeObserver(size);
    resize.observe(main);
    this.cleanupFns.push(() => resize.disconnect());

    motion.track(section, ({ pinned }) => {
      if (overflow) strip.style.transform = `translate3d(${(-pinned * overflow).toFixed(1)}px, 0, 0)`;
    });

    // Tabbing to a card that is off screen has to move the strip, not scroll inside it.
    const onFocus = (event: FocusEvent) => {
      const card = event.target as HTMLElement;
      if (!overflow || !card.matches(':focus-visible')) return;
      const wanted = clamp01((card.offsetLeft - main.clientWidth * 0.2) / overflow) * overflow * WORK_SCROLL_RATIO;
      strip.parentElement!.scrollLeft = 0;
      main.scrollTo({ top: main.scrollTop + section.getBoundingClientRect().top + wanted, behavior: 'smooth' });
    };
    strip.addEventListener('focusin', onFocus);
    this.cleanupFns.push(() => strip.removeEventListener('focusin', onFocus));
  }

  private initDeepLinks(): void {
    const goTo = (id: string) => {
      const course = this.disciplines.findIndex((d) => d.id === id);
      if (course >= 0) this.scrollToDiscipline(course);
      else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    const fragments = this.route.fragment.subscribe((id) => {
      if (id) setTimeout(() => goTo(id), 150);
    });
    const url = this.route.url.subscribe((segments) => {
      if (segments[0]?.path === 'academy') setTimeout(() => goTo('academy'), 200);
    });
    this.cleanupFns.push(() => {
      fragments.unsubscribe();
      url.unsubscribe();
    });

    // Sent by the header menu, which only knows the course id.
    this.listen('atelier:discipline' as keyof WindowEventMap, (event) =>
      goTo((event as CustomEvent<string>).detail)
    );
  }
}
