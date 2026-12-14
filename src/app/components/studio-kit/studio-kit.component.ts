import { CommonModule } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, signal, viewChild, viewChildren, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AnalyticsService } from '../../services/analytics.service';

type Category = 'Furniture & Storage' | 'Tools & Measuring' | 'Clay & Materials' | 'Workshop & Safety' | 'Demo Models' | 'Digital & Scanning' | 'Fabrication & Finishing';

interface Equipment {
  id: number;
  name: string;
  category: Category;
  image: string;
  info: string;
  use: string;
}

/** Folder that holds the photos. Change if your assets live elsewhere. */
const IMG = '/images/equipment/';
/** WhatsApp number (country code, digits only) and email that receive enquiries. */
const WHATSAPP = '917385933321';
const EMAIL = 'dkoren@2nomadstudio.com';

const item = (id: number, category: Category, name: string, file: string, info: string, use: string): Equipment => ({
  id, category, name, info, use,
  image: `${IMG}${String(id).padStart(2, '0')}-${file}.webp`,
});

const F: Category = 'Furniture & Storage';
const T: Category = 'Tools & Measuring';
const C: Category = 'Clay & Materials';
const W: Category = 'Workshop & Safety';
const D: Category = 'Demo Models';
const S: Category = 'Digital & Scanning';
const P: Category = 'Fabrication & Finishing';

const EQUIPMENT: Equipment[] = [
  item(1, F, 'Student Workbench', 'student-workbench', 'Sturdy bench with a wooden top, drawers and a lower shelf.', 'Individual modelling station for each student.'),
  item(2, F, 'Adjustable Stool', 'adjustable-stool', 'Height-adjustable stool with foot ring and castors.', 'Comfortable working posture at any bench height.'),
  item(3, F, 'Instructor Modelling Table', 'instructor-modelling-table', 'Wide wooden-top table with multiple drawers.', 'Live demonstrations and design reviews.'),
  item(4, F, 'Lockable Tool Cabinet', 'lockable-tool-cabinet', 'Metal cabinet with a lock and tool pockets.', 'Keeps studio tools secure and organised.'),
  item(5, F, 'Model Storage Rack', 'model-storage-rack', 'Mobile multi-shelf mesh rack on castors.', 'Stores and moves work-in-progress models.'),
  item(6, T, 'Student Sculpting Toolkit', 'student-sculpting-toolkit', 'Portable case with an assorted set of sculpting tools.', 'A complete personal kit for each learner.'),
  item(7, T, 'Professional Styling Rake & Scraper Set', 'styling-rake-scraper-set', 'Rakes, loops, scrapers and spatulas.', 'Shaping and refining clay surfaces.'),
  item(8, T, 'Manual Modelling Turntable', 'manual-modelling-turntable', 'Rotating round platform on a heavy base.', 'Work on a model from every angle.'),
  item(9, T, 'Digital Caliper', 'digital-caliper', 'Sliding caliper with a digital readout.', 'Checking widths, depths and diameters.'),
  item(10, T, 'Profile Gauge Set', 'profile-gauge-set', 'Set of metal gauges in several sizes.', 'Checking and transferring surface profiles.'),
  item(11, T, 'Steel Rule & Divider Set', 'steel-rule-divider-set', 'Steel rule with dividers.', 'Marking out and transferring dimensions.'),
  item(12, T, 'Surface Plate & Height Gauge', 'surface-plate-height-gauge', 'Flat reference plate with an upright height gauge.', 'Measuring heights from a true datum.'),
  item(13, T, 'Rolling Pin & Cutting Mat', 'rolling-pin-cutting-mat', 'Wooden rolling pin, gridded mat and blade.', 'Rolling and cutting even clay slabs.'),
  item(14, T, 'Armature Stand', 'armature-stand', 'Upright metal stand with adjustable clamps.', 'Supports the inner frame of a model.'),
  item(15, C, 'Industrial Styling Clay Blocks', 'industrial-styling-clay-blocks', 'Block-form clay for styling work.', 'Automotive and product surface development.'),
  item(16, C, 'Soft Modelling Clay', 'soft-modelling-clay', 'Easy-to-shape modelling clay.', 'Quick form studies and beginner practice.'),
  item(17, C, 'Water-Based Clay', 'water-based-clay', 'Moist, workable natural clay.', 'Free-form sculpting and volume exploration.'),
  item(18, C, 'Foam, Wood & Fasteners', 'foam-wood-fasteners', 'Assorted blocks, rods and hardware.', 'Building armatures and model cores.'),
  item(19, C, 'Model Boards', 'model-boards', 'Framed flat boards in two sizes.', 'A stable, movable base for each model.'),
  item(20, F, 'Sealed Clay Storage Bins', 'clay-storage-bins', 'Clear bins with clip-lock lids.', 'Keeps clay clean and stops it drying out.'),
  item(21, W, 'Thermostatic Clay Warming Oven', 'clay-warming-oven', 'Temperature-controlled warming cabinet.', 'Softens styling clay before application.'),
  item(22, W, 'Wash Sink with Silt Trap', 'wash-sink-silt-trap', 'Sink with a tap and a settling tank.', 'Washing up without clay blocking drains.'),
  item(23, W, 'Ventilation Extraction Unit', 'ventilation-extraction-unit', 'Fan unit with a control panel.', 'Keeps studio air moving and comfortable.'),
  item(24, W, 'Dust Extractor', 'dust-extractor', 'Wheeled extractor with a flexible hose.', 'Collects dust from sanding and shaping.'),
  item(25, W, 'PPE & Fire Safety Kit', 'ppe-fire-safety-kit', 'Case with goggles and protective supplies.', 'Basic personal protection for the workshop.'),
  item(26, W, 'Task Lighting', 'task-lighting', 'Adjustable-arm bench lamp.', 'Reading highlights and surface detail.'),
  item(27, W, 'Photography Lighting Kit', 'photography-lighting-kit', 'Foldable light boxes and shades.', 'Documenting finished models for portfolios.'),
  item(28, D, 'Geometric Clay Solids', 'geometric-clay-solids', 'Sphere, cube, cylinder and cone.', 'Learning basic form and proportion.'),
  item(29, D, 'Surface Transition Model', 'surface-transition-model', 'Block showing steps and blended surfaces.', 'Teaching how surfaces meet and flow.'),
  item(30, D, '1:5 Scale Car Clay Model', 'car-clay-model', 'Sports car form in clay.', 'Reference for automotive surfacing.'),
  item(31, D, '1:3 Scale Motorcycle Clay Model', 'motorcycle-clay-model', 'Classic motorcycle form in clay.', 'Reference for two-wheeler design.'),
  item(32, D, '1:3 Scale Scooter Clay Model', 'scooter-clay-model', 'Scooter form in clay.', 'Reference for body panel styling.'),
  item(33, D, 'Handheld Product Clay Model', 'handheld-product-model', 'Organic handheld device form.', 'Studying grip and product form.'),
  item(34, D, 'Small Appliance Clay Model', 'small-appliance-model', 'Compact appliance form with handle.', 'Practising product design detailing.'),
  item(35, D, 'Ergonomic Handle Demonstrator', 'ergonomic-handle-demo', 'Loop handle with a textured grip zone.', 'Teaching ergonomics through touch.'),
  item(36, D, 'Sectioned Armature Demonstrator', 'sectioned-armature-demo', 'Cut-away model showing the internal frame.', 'Explaining how a clay model is built up.'),
  item(37, T, 'Coordinate Measuring Bench & Bridge', 'coordinate-bench-bridge', 'Flat reference bed with a measuring bridge.', 'Setting and checking points on large models.'),
  item(38, S, 'Blue Light 3D Scanner', 'blue-light-3d-scanner', 'Optical scanner for capturing 3D surfaces.', 'Turning physical models into digital data.'),
  item(39, S, 'CAD & Rendering Workstation', 'cad-rendering-workstation', 'Computer setup for 3D modelling and rendering.', 'Digital surfacing and presentation images.'),
  item(40, S, 'Pen Display Tablet', 'pen-display-tablet', 'Screen that you draw on with a stylus.', 'Digital sketching and sculpting.'),
  item(41, S, '3D Printer', '3d-printer', 'Machine that builds parts layer by layer.', 'Printing small parts and concept models.'),
  item(42, S, 'Design Review Display', 'design-review-display', 'Large screen for presentations.', 'Team reviews of sketches and 3D models.'),
  item(43, P, 'CNC Router / Milling Machine', 'cnc-milling-machine', 'Computer-controlled cutting machine.', 'Milling foam bucks and patterns.'),
  item(44, P, 'Hot Wire Foam Cutter', 'hot-wire-foam-cutter', 'Heated wire cutter for foam.', 'Rough shaping of model cores.'),
  item(45, P, 'Belt & Disc Sander', 'belt-disc-sander', 'Bench-mounted sanding machine.', 'Finishing wood, plastic and foam parts.'),
  item(46, P, 'Bench Drill', 'bench-drill', 'Upright drill with a work table.', 'Accurate holes for armatures and fixtures.'),
  item(47, P, 'TIG / MIG Welding Station', 'welding-station', 'Welding set with a work area.', 'Building armatures and frames.'),
  item(48, P, 'FRP & Vacuum Bagging Station', 'frp-vacuum-bagging-station', 'Table and equipment for composite work.', 'Making moulds and composite panels.'),
  item(49, P, 'Air Compressor & Spray Gun', 'air-compressor-spray-gun', 'Compressed air supply with spray gun.', 'Priming and painting models.'),
  item(50, P, 'Spray Painting Booth', 'spray-painting-booth', 'Enclosed painting space with extraction.', 'Cleaner, safer surface finishing.'),
  item(51, W, 'Surface Inspection Light Tunnel', 'inspection-light-tunnel', 'Long parallel lights around the model area.', 'Reading reflections to find surface faults.'),
  item(52, T, 'Tape Drawing Board', 'tape-drawing-board', 'Large wall board for full-size layouts.', 'Developing lines and proportions.'),
];

@Component({
  selector: 'app-studio-kit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './studio-kit.component.html',
  styleUrls: ['./studio-kit.component.css'],
})
export class StudioKitComponent implements OnDestroy {
  readonly categories: ('All' | Category)[] = ['All', F, T, C, S, P, W, D];
  readonly active = signal<'All' | Category>('All');
  readonly visible = computed(() =>
    this.active() === 'All' ? EQUIPMENT : EQUIPMENT.filter(e => e.category === this.active()));

  readonly selected = signal<Equipment[]>([]);
  readonly detail = signal<Equipment | null>(null);
  /** Items whose photo file is not in the folder yet. */
  readonly missing = signal<ReadonlySet<number>>(new Set());
  readonly submitted = signal(false);
  readonly status = signal('');

  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly enquiry = viewChild<ElementRef<HTMLElement>>('enquiry');
  private observer?: IntersectionObserver;
  private formObserver?: IntersectionObserver;
  readonly enquiryInView = signal(false);

  private readonly analytics = inject(AnalyticsService);
  readonly form;

  constructor(fb: FormBuilder) {
    this.form = fb.nonNullable.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      organisation: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)]],
      studioType: ['College / Institute', Validators.required],
      seats: [12, [Validators.required, Validators.min(1)]],
      message: [''],
    });

    // Hide the floating button while the form is on screen.
    effect(() => {
      const el = this.enquiry()?.nativeElement;
      if (!el || this.formObserver || typeof IntersectionObserver === 'undefined') return;
      this.formObserver = new IntersectionObserver(([e]) => this.enquiryInView.set(e.isIntersecting));
      this.formObserver.observe(el);
    });

    // Scroll-reveal; re-runs whenever the filter renders new cards.
    effect(() => {
      const cards = this.cards();
      if (typeof IntersectionObserver === 'undefined') return;
      this.observer ??= new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in-view');
            this.observer?.unobserve(e.target);
          }
        }
      }, { threshold: 0.12 });
      cards.forEach(c => {
        if (!c.nativeElement.classList.contains('in-view')) this.observer!.observe(c.nativeElement);
      });
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.formObserver?.disconnect();
  }

  noPhoto(id: number): void {
    this.missing.update(s => new Set(s).add(id));
  }

  isSelected(e: Equipment): boolean {
    return this.selected().some(s => s.id === e.id);
  }

  toggle(e: Equipment): void {
    this.selected.update(list =>
      list.some(s => s.id === e.id) ? list.filter(s => s.id !== e.id) : [...list, e]);
  }

  selectAllVisible(): void {
    this.selected.update(list => [...list, ...this.visible().filter(v => !list.some(s => s.id === v.id))]);
  }

  clear(): void {
    this.selected.set([]);
  }

  open(e: Equipment): void {
    this.detail.set(e);
    this.dialog()?.nativeElement.showModal();
  }

  close(): void {
    this.dialog()?.nativeElement.close();
  }

  step(dir: 1 | -1): void {
    const list = this.visible();
    const i = list.findIndex(e => e.id === this.detail()?.id);
    this.detail.set(list[(i + dir + list.length) % list.length]);
  }

  goToEnquiry(): void {
    this.enquiry()?.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  /** 3D tilt + moving glare on mouse devices. */
  tilt(ev: PointerEvent): void {
    if (ev.pointerType !== 'mouse') return;
    const el = ev.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    const y = (ev.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  }

  untilt(ev: PointerEvent): void {
    const el = ev.currentTarget as HTMLElement;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  send(via: 'whatsapp' | 'email'): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.status.set('Please correct the highlighted fields.');
      return;
    }
    const v = this.form.getRawValue();
    const list = this.selected().map((e, i) => `${i + 1}. ${e.name}`).join('\n') || 'Full studio setup - please advise';
    const body = [
      'Design Studio Equipment Enquiry',
      `Name: ${v.name}`,
      `Organisation: ${v.organisation || '-'}`,
      `Email: ${v.email}`,
      `Phone: ${v.phone}`,
      `Studio type: ${v.studioType}`,
      `Seats: ${v.seats}`,
      '', 'Equipment:', list,
      '', `Message: ${v.message || '-'}`,
    ].join('\n');

    if (via === 'whatsapp') {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    } else {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Studio Equipment Enquiry - ' + v.name)}&body=${encodeURIComponent(body)}`;
    }
    this.analytics.trackStudioKitInquiry(this.selected().length);
    this.status.set(`Your enquiry is ready. Press send in ${via === 'whatsapp' ? 'WhatsApp' : 'your email app'} to deliver it.`);
  }
}
