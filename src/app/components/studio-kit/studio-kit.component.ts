import { PhotoViewerComponent, ViewerPhoto } from '../photo-viewer/photo-viewer.component';
import { RevealDirective } from '../../motion/reveal.directive';
import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnalyticsService } from '../../services/analytics.service';
import {
  emailAddress,
  fieldError,
  personName,
  phoneNumber,
  requiredText,
} from '../../validators/form-validators';

export interface StudioBuildShowcase {
  id: string;
  /** Short name used on the opening tabs. */
  category: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  summary: string;
  highlights: string[];
  capacityLabel: string;
}

export interface TurnkeyPhase {
  title: string;
  detail: string;
}

const WHATSAPP = '917385933321';
const EMAIL = 'dkoren@2nomadstudio.com';

const STUDIO_BUILDS: StudioBuildShowcase[] = [
  {
    id: 'oem-clay-floor',
    category: 'OEM Clay Studio',
    tag: 'OEM styling floor, 1:1 scale',
    title: 'Full-Scale Automotive Clay & Highlight Studio',
    subtitle: 'Active 1:1 vehicle styling bay engineered around precision overhead reflection lighting',
    image: '/images/work/full-scale-clay-coupe-studio.webp',
    alt: 'Real full-scale automotive clay design studio with modellers surfacing a 1:1 sports coupe under overhead linear light banks',
    summary:
      'Built from bare concrete into a working styling floor — complete with overhead longitudinal highlight-inspection lighting, full-size layout whiteboards, perimeter shelving, and 1:1 surfacing clearance.',
    highlights: [
      'Overhead longitudinal highlight inspection lighting',
      'Full-scale 1:1 car & two-wheeler working floor clearance',
      'Integrated layout boards, tooling racks & clay workflow',
    ],
    capacityLabel: '1:1 Car & Two-Wheeler Floor',
  },
  {
    id: 'academic-studio',
    category: 'Academic Studio',
    tag: 'University and institute clay floor',
    title: 'Transportation Design & Clay Teaching Studio',
    subtitle: 'Multi-bench scale modelling classroom built for hands-on design cohorts',
    image: '/images/work/scale-clay-fleet-studio.webp',
    alt: 'Real scale automotive clay modelling studio floor with multiple 1:4 and 1:5 clay vehicle bucks, workbenches, and pin-up boards',
    summary:
      'A disciplined academic studio floor integrating dedicated scale modelling benches, reference pin-up walls, clay conditioning ovens, and demonstration bucks so students learn real automotive proportions hands-on.',
    highlights: [
      'Multi-bench scale clay study stations (1:4 & 1:5)',
      'Reference pin-up boards & thermal clay conditioning bay',
      'Curriculum-ready layout for colleges & design institutes',
    ],
    capacityLabel: '12–30 Student Benches',
  },
  {
    id: 'digital-studio-bay',
    category: 'Digital & 3D Lab',
    tag: 'Clay-to-CAD studio',
    title: 'Digital Surfacing & Design Review Studio',
    subtitle: 'Seamless flow between pen-display CAD stations, critique tables, and scale model archives',
    image: '/images/work/studio-13.webp',
    alt: 'Real collaborative digital sculpting and scale model archive room with wooden workstations, pen displays, and pendant lighting',
    summary:
      'Designed so physical clay studies and digital Class-A surfacing sit steps apart — featuring dual-screen pen-display workstations, scale model display walls, critique tables, and warm low-fatigue lighting.',
    highlights: [
      'Dual-display Class-A CAD & pen-tablet workstations',
      'Dedicated scale speedform display & pin-up critique wall',
      'Balanced linear LED and warm architectural task lighting',
    ],
    capacityLabel: '6–16 Digital Stations',
  },
  {
    id: 'prototype-workshop',
    category: 'Prototype Workshop',
    tag: 'Prototyping and assembly bay',
    title: 'Full-Scale Prototype & Running Build Floor',
    subtitle: 'Engineered to take approved forms into chassis assembly, composites, and exhibition builds',
    image: '/images/work/shelby-cobra-assembly-team.webp',
    alt: 'Real full-scale prototype workshop bay with overhead hoist, wall-mounted tool boards, whiteboards, and running roadster prototype',
    summary:
      'An industrial build floor built to take designs from concept into functional road hardware and show builds — integrating overhead lifting hoists, tool walls, fabrication benches, and team assembly clearance.',
    highlights: [
      'Full-vehicle assembly clearance & overhead gantry hoist',
      'Organized wall tool racks, whiteboards & fabrication bays',
      'Ready for TIG chassis, FRP composites & show finishing',
    ],
    capacityLabel: 'Full Vehicle Fabrication Bay',
  },
  {
    id: 'additive-print-bay',
    category: 'Digital & 3D Lab',
    tag: 'Rapid prototyping and sketch wall',
    title: '3D Additive Prototyping & Concept Pin-Up Bay',
    subtitle: 'Overnight SLA & FDM part fabrication directly alongside design ideation walls',
    image: '/images/work/additive-print-cure-lab.webp',
    alt: 'Real 3D additive printing and resin curing lab featuring multi-material FDM and 16K SLA printers in the studio',
    summary:
      'Pairing industrial resin and multi-filament 3D printers with full-wall concept pin-up boards and metrology desks so teams move from hand sketch to physical test components within hours.',
    highlights: [
      'Dedicated SLA resin & multi-material FDM print bay',
      'Full-wall acoustic pin-up boards for sketch reviews',
      'Direct physical verification beside CAD workstations',
    ],
    capacityLabel: 'Rapid Prototyping Bay',
  },
  {
    id: 'tooling-fabrication-shop',
    category: 'Prototype Workshop',
    tag: 'Machining and tooling shop',
    title: 'Pattern Tooling and Wood Workshop',
    subtitle: 'Equipped for buck cores, armature prep, woodworking, and clean dust extraction',
    image: '/images/work/studio-10.webp',
    alt: 'Real studio fabrication and tooling workshop featuring precision router table, wall-mounted power tool racks, and dust extraction hoses',
    summary:
      'A dedicated fabrication room handling foam/wood core shaping, fixture prep, and armature machining with organized power-tool racks and active dust extraction so the main styling floor stays spotless.',
    highlights: [
      'Precision routing, cutting & armature fixture benches',
      'Active dust extraction separating workshop debris',
      'Wall-mounted power & hand tool organization',
    ],
    capacityLabel: 'Dedicated Tooling Room',
  },
];

const TURNKEY_PHASES: TurnkeyPhase[] = [
  {
    title: 'Space Audit & Studio Zoning',
    detail:
      'We evaluate your bare shell, ceiling clearances, electrical load, and extraction paths to zone clay, CAD, scanning, and fabrication without workflow bottlenecks.',
  },
  {
    title: 'Lighting, Plates & Custom Fabrication',
    detail:
      'We engineer and build your longitudinal highlight-inspection light tunnels, coordinate reference plates, custom steel-and-wood benches, and finishing booths.',
  },
  {
    title: 'Integrated Sourcing & Calibration',
    detail:
      'Instead of you managing 40 separate suppliers, we procure, install, and calibrate all clay conditioning units, metrology scanners, tools, and safety systems.',
  },
  {
    title: 'Handover & Team Onboarding',
    detail:
      'Once your studio is built, 2NOMADS practitioners run hands-on onboarding sessions for your faculty, modellers, or engineering team so the floor performs on day one.',
  },
];

@Component({
  selector: 'app-studio-kit',
  standalone: true,
  imports: [ReactiveFormsModule, PhotoViewerComponent, RevealDirective],
  templateUrl: './studio-kit.component.html',
  styleUrls: ['../../pages/page.css', './studio-kit.component.css'],
})
export class StudioKitComponent {
  readonly studioTypes = [
    'College / University Studio',
    'OEM Styling & Clay Facility',
    'Digital CAS & 3D Metrology Lab',
    'Complete Multi-Bay Design Centre',
  ];

  readonly heroPreviewIndex = signal<number>(0);
  readonly submitted = signal<boolean>(false);
  readonly status = signal<string>('');

  readonly builds = STUDIO_BUILDS;
  readonly phases = TURNKEY_PHASES;

  readonly photos: ViewerPhoto[] = STUDIO_BUILDS.map((b) => ({
    image: b.image,
    alt: b.alt,
    title: b.title,
    text: b.summary,
  }));

  private readonly enquiryEl = viewChild<ElementRef<HTMLElement>>('enquiry');

  private readonly analytics = inject(AnalyticsService);
  readonly form;

  constructor(fb: FormBuilder) {
    this.form = fb.nonNullable.group({
      name: ['', personName()],
      organisation: [''],
      email: ['', emailAddress()],
      phone: ['', phoneNumber({ landline: true })],
      studioType: ['College / University Studio', Validators.required],
      floorScale: ['12–20 Benches / ~2,000 sq ft', requiredText('Enter the approximate space or capacity')],
      message: [''],
    });
  }

  selectHeroBuild(idx: number): void {
    this.heroPreviewIndex.set(idx);
  }

  /** The enquiry scope that matches a finished studio, so the form opens already filled in. */
  scopeFor(build: StudioBuildShowcase): string {
    if (build.category === 'Academic Studio') return 'College / University Studio';
    if (build.category === 'Digital & 3D Lab') return 'Digital CAS & 3D Metrology Lab';
    return 'OEM Styling & Clay Facility';
  }

  scrollToEnquiry(preselectType?: string): void {
    if (preselectType) {
      this.form.patchValue({ studioType: preselectType });
    }
    this.enquiryEl()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  errorText(name: keyof typeof this.form.controls): string {
    return fieldError(this.form.controls[name], this.invalid(name));
  }

  send(via: 'whatsapp' | 'email'): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.status.set('Please correct the highlighted fields.');
      setTimeout(() => this.enquiryEl()?.nativeElement.querySelector<HTMLElement>('.is-invalid')?.focus());
      return;
    }

    const v = this.form.getRawValue();
    const body = [
      'Turnkey Design Studio Build Enquiry',
      `Name: ${v.name}`,
      `Institution / Company: ${v.organisation || '-'}`,
      `Email: ${v.email}`,
      `Phone / WhatsApp: ${v.phone}`,
      `Studio Build Scope: ${v.studioType}`,
      `Estimated Space / Capacity: ${v.floorScale}`,
      `Project Notes: ${v.message || '-'}`,
    ].join('\n');

    if (via === 'whatsapp') {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    } else {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Turnkey Studio Build Proposal — ' + v.name)}&body=${encodeURIComponent(body)}`;
    }

    this.analytics.trackStudioKitInquiry(1);
    this.status.set(
      `Your studio proposal request is ready. Press send in ${via === 'whatsapp' ? 'WhatsApp' : 'your email app'} to deliver it.`
    );
  }
}
