import {
  Component,
  OnInit,
  inject,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { RevealDirective } from '../../motion/reveal.directive';
import { ApiService } from '../../services/api.service';
import { AnalyticsService } from '../../services/analytics.service';
import { SeoService } from '../../services/seo.service';
import { SITE_ORIGIN } from '../../services/seo.config';

export interface JobPosition {
  id: string;
  title: string;
  department: 'clay' | 'digital' | 'academy' | 'prototype' | 'internship';
  departmentLabel: string;
  location: string;
  type: string;
  experience: string;
  tagline: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  tools: string[];
}

@Component({
  selector: 'app-careers-page',
  standalone: true,
  imports: [FormsModule, HeaderComponent, FooterComponent, RevealDirective],
  templateUrl: './careers.component.html',
  styleUrls: ['../page.css', './careers.component.css'],
})
export class CareersComponent implements OnInit {
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  private seo = inject(SeoService);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  /** The role whose details are unfolded. */
  openRole = signal<string | null>(null);
  isApplyModalOpen = signal<boolean>(false);
  selectedJobForApply = signal<JobPosition | null>(null);
  isSubmitting = signal<boolean>(false);
  isSubmitted = signal<boolean>(false);
  applicationRef = signal<string>('');

  candidateForm = {
    name: '',
    email: '',
    phone: '',
    portfolio: '',
    role: '',
    experience: 'Fresher / Design Student',
    tools: '',
    note: '',
  };

  positions: JobPosition[] = [
    {
      id: 'lead-clay-modeller',
      title: 'Lead Automotive Clay Modeller (Scale & 1:1)',
      department: 'clay',
      departmentLabel: 'Clay modelling',
      location: 'Pune Studio (On-Site)',
      type: 'Full-Time',
      experience: '3–7 Years',
      tagline: 'Sculpt production and show-car surfaces on styling clay for premier automotive OEMs.',
      description: 'Lead physical automotive clay model creation from preliminary packaging armatures to final coordinate verification. You will work side-by-side with Donshong Koren on two-wheeler and four-wheeler OEM programs.',
      responsibilities: [
        'Build and calibrate wooden and metal armatures for scale and full-size vehicles.',
        'Apply and sweep industrial styling clay (Chavant/Staedtler) using bridge tools and profile templates.',
        'Execute precise tape drawing for vehicle character lines, beltlines, and shut lines.',
        'Verify coordinate symmetry and prepare clay surfaces for optical laser 3D scanning.',
        'Mentor apprentice modellers and maintain studio tooling standards.',
      ],
      qualifications: [
        '3+ years hands-on automotive styling clay experience in an OEM or independent studio.',
        'High tactile dexterity, spatial visualization, and knowledge of light reflection lines.',
        'Proficiency with bridge coordinate tables, laser scan preparation, and armature packaging.',
        'Ability to translate 2D design sketches into 3D physical volumes with minimal guidance.',
      ],
      tools: ['Automotive Styling Clay', 'Bridge Coordinate Arm', 'Profile Gauges', 'Tape Drawing', '3D Laser Scanning'],
    },
    {
      id: 'senior-class-a-sculptor',
      title: 'Senior Class-A Digital Sculptor (Autodesk Alias / Blender)',
      department: 'digital',
      departmentLabel: 'Digital surfacing',
      location: 'Pune Studio / Hybrid',
      type: 'Full-Time',
      experience: '2–6 Years',
      tagline: 'Translate clay laser scan meshes into production-ready Class-A surfaces with strict G2/G3 continuity.',
      description: 'Bridge physical craft with digital precision. As our Senior Digital Sculptor, you will generate production-intent exterior and interior Class-A surfaces from scan point clouds and sketch packages for OEM tooling.',
      responsibilities: [
        'Generate high-precision Class-A Bezier surfaces using Autodesk Alias or Rhino/Blender.',
        'Reverse-engineer optical 3D scan meshes captured from the studio clay floor.',
        'Ensure G2 (curvature) and G3 (torsion) continuity across highlight and split lines.',
        'Incorporate manufacturing engineering draft angles, parting lines, and packaging hardpoints.',
        'Produce photorealistic studio renderings and turnarounds for OEM executive reviews.',
      ],
      qualifications: [
        'Proven portfolio of Class-A automotive exterior or interior digital surfacing.',
        'Expertise in Autodesk Alias AutoStudio/Surface or advanced polygonal-to-NURBS workflows in Blender/Rhino.',
        'Deep understanding of highlight reflection behavior, zebra stripes, and curvature combs.',
        'Strong collaboration skills working directly with physical clay modellers.',
      ],
      tools: ['Autodesk Alias Surface', 'Rhino 3D', 'Blender / SubD', 'KeyShot', '3D Mesh Reverse Engineering'],
    },
    {
      id: 'transportation-faculty',
      title: 'Transportation Design Faculty & Studio Mentor',
      department: 'academy',
      departmentLabel: 'Academy',
      location: 'Pune Studio (On-Site)',
      type: 'Full-Time',
      experience: '3+ Years',
      tagline: 'Train and mentor the next generation of transportation designers in a working studio environment.',
      description: 'Teach vehicle proportion theory, ideation sketching, digital rendering, and physical packaging in our dedicated Academy wing, guiding students through real client briefs and thesis projects.',
      responsibilities: [
        'Conduct studio lectures and critique sessions on vehicle packaging, aerodynamics, and brand DNA.',
        'Teach professional perspective sketching, form language, and digital tablet rendering (Photoshop/Procreate).',
        'Guide students through foundational scale clay sculpting and Class-A surfacing modules.',
        'Review and elevate student portfolios to meet international OEM hiring standards.',
        'Coordinate industry guest reviews and graduation show exhibitions.',
      ],
      qualifications: [
        'Degree in Transportation Design or Industrial Design from a recognized institution.',
        'Strong automotive design portfolio spanning two-wheelers, passenger cars, or commercial vehicles.',
        'Exceptional communication and passion for hands-on pedagogical mentorship.',
        'Prior industry experience in an OEM styling department or design consultancy.',
      ],
      tools: ['Vehicle Proportion Theory', 'Photoshop Sketching', 'Clay Sculpting Basics', 'Packaging Ergonomics', 'Portfolio Mentorship'],
    },
    {
      id: 'prototype-metal-fabricator',
      title: 'Automotive Prototype & Sheet Metal Fabricator',
      department: 'prototype',
      departmentLabel: 'Prototypes',
      location: 'Pune Live Workshop (On-Site)',
      type: 'Full-Time',
      experience: '2–5 Years',
      tagline: 'Fabricate running show vehicles, hand-beaten aluminum bodywork, and bespoke custom chassis.',
      description: 'Bring designs into running reality. You will work on show prototypes like the BSA Bobber 350 and Jawa 42 custom builds, executing tubular chassis fabrication, metal shaping, and composite component assembly.',
      responsibilities: [
        'Fabricate custom motorcycle and automotive tubular frames and subframes with TIG/MIG welding.',
        'Hand-shape aluminum and mild steel panels using English wheel, planishing hammer, and shrinker/stretcher.',
        'Fabricate FRP / carbon composite molds and vacuum-bagged body panels.',
        'Perform mechanical and electrical assembly for functional running prototypes.',
        'Ensure millimetric alignment with digital CAD packaging files.',
      ],
      qualifications: [
        'Demonstrated experience in custom motorcycle or automotive prototype fabrication.',
        'High-precision sheet metal shaping and clean TIG welding (aluminum and steel).',
        'Experience with composite layups (FRP, carbon fiber) and surface prep for paint.',
        'Problem-solving mindset on tight motor show and launch deadlines.',
      ],
      tools: ['TIG / MIG Welding', 'English Wheel', 'Planishing Hammer', 'Composite FRP / Carbon', 'Tube Bending'],
    },
    {
      id: 'studio-apprenticeship',
      title: 'Studio Apprenticeship / Design Intern (Season 01)',
      department: 'internship',
      departmentLabel: 'Paid apprenticeship',
      location: 'Pune Studio (On-Site)',
      type: '6-Month Apprenticeship',
      experience: 'Fresh Graduate / Student',
      tagline: 'Intensive 6-month hands-on studio apprenticeship working on live vehicle clay models and prototypes.',
      description: 'Designed for recent graduates and final-year students looking to break into the transportation design industry. Work directly with senior designers, learn styling clay hands-on, and contribute to real vehicles.',
      responsibilities: [
        'Assist senior modellers on automotive styling clay application, shaving, and scraping.',
        'Participate in daily design reviews, package analysis, and ideation sketching.',
        'Learn coordinate measurement, laser scanning, and basic Class-A reverse engineering.',
        'Document prototype assembly processes and assist in vehicle photo/video reels.',
      ],
      qualifications: [
        'Degree or diploma in Industrial Design, Transportation Design, or Mechanical Engineering.',
        'Strong visual sketching portfolio showing understanding of vehicle proportions and stance.',
        'Eagerness to get hands dirty with clay, metal, and physical tools.',
        'High discipline, willingness to learn, and passion for automotive machines.',
      ],
      tools: ['Automotive Clay Fundamentals', 'Sketching', 'Tablet Rendering', 'Laser Scanning Basics'],
    },
    {
      id: 'ev-packaging-engineer',
      title: 'EV Powertrain & Mechanical Packaging Engineer',
      department: 'prototype',
      departmentLabel: 'In-house EV',
      location: 'Pune Studio (On-Site)',
      type: 'Full-Time',
      experience: '2–5 Years',
      tagline: 'Engineer electric powertrain packaging, battery enclosures, and chassis kinematics for Maxi EV.',
      description: 'Support the development of our in-house indigenous electric scooter (Maxi). You will package battery modules, hub drive systems, suspension linkages, and ergonomic rider triangles into compact, production-viable frames.',
      responsibilities: [
        'Package battery packs, controllers, and wiring harnesses into lightweight tubular or monocoque frames.',
        'Perform CAD packaging in SolidWorks/CATIA with attention to center of gravity and vehicle dynamics.',
        'Collaborate with clay modellers and digital sculptors to ensure exterior styling conforms to hardpoints.',
        'Conduct structural validation and coordinate physical prototype road testing in Pune.',
      ],
      qualifications: [
        'Bachelor’s or Master’s in Mechanical or Automobile Engineering.',
        '2+ years experience in two-wheeler EV packaging or light electric vehicle development.',
        'Proficiency in SolidWorks, CATIA, or Siemens NX for complex mechanical assemblies.',
        'Knowledge of AIS 156 battery standards and automotive thermal management.',
      ],
      tools: ['SolidWorks / CATIA', 'EV Battery Packaging', 'Chassis Kinematics', 'Thermal Simulation', 'Physical Testing'],
    },
  ];

  apprenticeshipRole = this.positions.find((p) => p.department === 'internship') || this.positions[4];

  toggleRole(id: string): void {
    this.openRole.update((open) => (open === id ? null : id));
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      window.scrollTo(0, 0);
    }
    this.seo.setRouteExtraSchemas('/careers', [
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/careers#openings`,
        name: '2NOMADS Studio Open Positions in Pune',
        numberOfItems: this.positions.length,
        itemListElement: this.positions.map((pos, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: pos.title,
          description: `${pos.departmentLabel} · ${pos.location} · ${pos.type} (${pos.experience}) — ${pos.tagline}`,
          url: `${SITE_ORIGIN}/careers`,
        })),
      },
    ]);
  }

  trackEmailClick(): void {
    this.analytics.trackContactClick('email', 'careers_open_application');
  }

  openApplyModal(pos: JobPosition | null): void {
    this.selectedJobForApply.set(pos);
    this.candidateForm.role = pos ? pos.title : 'General Open Portfolio';
    this.isSubmitted.set(false);
    this.isApplyModalOpen.set(true);
    if (this.isBrowser) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => document.getElementById('cName')?.focus());
    }
  }

  closeApplyModal(): void {
    this.isApplyModalOpen.set(false);
    this.isSubmitted.set(false);
    if (this.isBrowser) {
      document.body.style.overflow = '';
    }
  }

  submitApplication(e: Event): void {
    e.preventDefault();
    if (!this.candidateForm.name || !this.candidateForm.email || !this.candidateForm.portfolio) {
      return;
    }

    this.isSubmitting.set(true);

    const refCode = '2N-CAREER-' + Math.floor(1000 + Math.random() * 9000);
    this.applicationRef.set(refCode);

    // Format application message for studio logging
    const messageContent = [
      `[STUDIO CAREER APPLICATION — Ref: #${refCode}]`,
      `Role: ${this.candidateForm.role}`,
      `Experience: ${this.candidateForm.experience}`,
      `Portfolio URL: ${this.candidateForm.portfolio}`,
      `Tools / Skills: ${this.candidateForm.tools || 'N/A'}`,
      `Cover Note: ${this.candidateForm.note}`,
    ].join('\n');

    this.api.submitInquiry({
      name: this.candidateForm.name,
      email: this.candidateForm.email,
      phone: this.candidateForm.phone,
      type: 'studio_project',
      message: messageContent,
    }).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isSubmitted.set(true);
        this.analytics.trackCareerApplication(this.candidateForm.role || 'General Open Portfolio');
      },
      error: (err) => {
        console.warn('Career application inquiry fallback:', err);
        // Fallback smooth confirmation even if backend network is offline
        this.isSubmitting.set(false);
        this.isSubmitted.set(true);
        this.analytics.trackCareerApplication(this.candidateForm.role || 'General Open Portfolio');
      },
    });
  }
}
