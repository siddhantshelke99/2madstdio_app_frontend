import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { RevealDirective } from '../../motion/reveal.directive';

interface Stage {
  title: string;
  text: string;
  image: string;
  alt: string;
  video?: string;
}

interface ClassDay {
  name: string;
  hours: string;
  /** Position on an 11 am to 10 pm scale, in percent. Missing when there is no class. */
  start?: number;
  length?: number;
}

const OPENS = 11;
const SPAN = 11;
const slot = (from: number, to: number) => ({
  start: ((from - OPENS) / SPAN) * 100,
  length: ((to - from) / SPAN) * 100,
});

@Component({
  selector: 'app-master-class-page',
  standalone: true,
  imports: [RouterModule, HeaderComponent, FooterComponent, RevealDirective],
  templateUrl: './master-class.component.html',
  styleUrls: ['../page.css', './master-class.component.css'],
})
export class MasterClassPageComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;

  readonly activeStage = signal(0);

  readonly stages: Stage[] = [
    {
      title: 'Sketch',
      text: 'Research, rider packaging and proportion first. Then perspective sketching, speed forms and marker or tablet rendering, until one direction is worth building.',
      image: '/images/home/sketch.webp',
      alt: 'Marker sketch of a sports coupe on paper',
    },
    {
      title: 'Model in 2D and 3D',
      text: 'Orthographic drawings and full-size tape layouts become a digital surface in Alias, Rhino or Blender, checked for continuity and prepared for milling.',
      image: '/images/work/studio-16.webp',
      alt: 'Workstations and model shelves in the 2NOMADS studio',
    },
    {
      title: 'Sculpt in clay',
      text: 'Build the armature and foam core, lay on heated clay, then work it with rakes and steel slicks until the highlights run clean.',
      image: '/images/work/clay-bike-full-tape-blueprint.webp',
      alt: 'Full-size motorcycle with clay bodywork in front of its blueprint',
    },
    {
      title: 'Scan',
      text: 'Capture the finished clay with a blue-light scanner, clean the mesh, and compare it with the design you set out to make.',
      image: '/media/scan-poster.jpg',
      alt: 'Modeller scanning a clay form with a handheld 3D scanner',
      video: '/media/scan-video.mp4',
    },
    {
      title: 'Build the prototype',
      text: 'Patterns, moulds and composite panels. Chassis fabrication, paint, and fitting out the electric powertrain.',
      image: '/images/work/shelby-cobra-assembly-team.webp',
      alt: 'Students and technicians gathered around a car under assembly',
    },
    {
      title: 'Present it',
      text: 'Bring the parts together into the Maxi EV Scooter, finish your portfolio, and defend the work in front of a jury.',
      image: '/images/work/oneaxi-electric-scooter-studio.webp',
      alt: 'Rider on the red Maxi EV scooter at a race track',
    },
  ];

  readonly week: ClassDay[] = [
    ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((name) => ({
      name,
      hours: '6:30 to 10 pm',
      ...slot(18.5, 22),
    })),
    { name: 'Saturday', hours: 'Closed' },
    { name: 'Sunday', hours: '11 am to 8 pm', ...slot(11, 20) },
  ];

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const steps = [...this.host.nativeElement.querySelectorAll<HTMLElement>('.stage')];
    // A stage becomes current while it crosses the middle of the screen.
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.activeStage.set(steps.indexOf(entry.target as HTMLElement));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    steps.forEach((step) => this.observer!.observe(step));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
