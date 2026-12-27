import { Component, signal, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { RevealDirective } from '../../motion/reveal.directive';
import { InquiryComponent } from '../../components/inquiry/inquiry.component';

export interface StudioEquipment {
  id: string;
  name: string;
  model: string;
  image: string;
  specs: string;
  description: string;
  utility: string;
}

export interface StudioService {
  id: string;
  title: string;
  lead: string;
  image: string;
  points: string[];
}

@Component({
  selector: 'app-studio-page',
  standalone: true,
  imports: [RouterModule, HeaderComponent, FooterComponent, InquiryComponent, RevealDirective],
  templateUrl: './studio.component.html',
  styleUrls: ['../page.css', './studio.component.css'],
})
export class StudioPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);

  /** The equipment row that is unfolded; its photo shows beside the list. */
  openEquipment = signal<string>('eq-cmm');

  services: StudioService[] = [
    {
      id: 'clay-service',
      title: 'Automotive Clay Modelling (Scale 1:4 to Full 1:1)',
      image: '/images/work/full-scale-clay-coupe-studio.webp',
      lead: 'Physical 1:1 scale and proportion study models for two-wheelers, passenger vehicles, and commercial platforms.',
      points: [
        'Rigid welded steel & aluminium coordinate bridge chassis armatures',
        '60°C heated industrial sulfur-free styling clay application',
        'Precision scraping & contour highlight tuning under calibrated neon rays',
        'High-gloss Dynoc foil wrapping for realistic sheet metal board reviews'
      ]
    },
    {
      id: 'prototype-service',
      title: 'Show & Running Vehicle Prototypes',
      image: '/images/work/bsa-bobber-350-show.webp',
      lead: 'From exhibition turntable showpieces for Auto Expo to fully running testbeds with functional steering, suspension, and EV powertrain.',
      points: [
        'Turnkey show prototypes with operating bespoke LED optics & Class-A paint',
        'Tubular spaceframe chassis fabrication with road-tested suspension geometry',
        'In-house composite pattern milling & FRP vacuum bagging body panels',
        'Complete EV battery enclosure packaging, BMS wiring, and ICE integration'
      ]
    },
    {
      id: 'scanning-service',
      title: '3D Optical Scanning & Metrology Reverse Loop',
      image: '/images/work/studio-20.webp',
      lead: 'Bridging tactile handcraft and mathematical engineering with sub-millimeter structured light optical metrology.',
      points: [
        'Sub-millimeter optical capture of compound curved clay surfaces',
        'Dense point cloud to watertight triangular STL mesh polygonization',
        'Class-A reverse parametric NURBS surfacing in Autodesk Alias',
        'False-color deviation heatmaps comparing clay scans to target CAD models'
      ]
    },
    {
      id: 'digital-service',
      title: 'Digital Sculpting & Class-A Surfacing',
      image: '/images/work/studio-13.webp',
      lead: 'Computer-aided styling transforming initial conceptual silhouettes into production-ready mathematical geometry.',
      points: [
        'G0, G1, G2, and G3 continuous Class-A surface math in Alias AutoStudio',
        'Rapid Sub-D polygonal exploration in Blender for rapid packaging studies',
        'Watertight CAM toolpath export for 5-axis CNC router gantry milling',
        'Photorealistic raytraced KeyShot CGI visualizations for executive review decks'
      ]
    }
  ];

  allEquipment: StudioEquipment[] = [
    {
      id: 'eq-cmm',
      name: '1:1 Scale Coordinate Measurement Bench & Bridge (CMM)',
      model: '2NOMADS 1:1 Full-Scale Bridge Bench',
      image: '/images/work/clay-height-gauge.webp',
      specs: '3800mm x 1600mm Bed · Dual Vernier Height Towers · ±0.05mm Datum Tolerance',
      description: 'Heavy ground-steel coordinate datum fixture designed for two-wheeler and vehicle scale clay blockouts with precision horizontal/vertical measuring calipers.',
      utility: 'Establishes symmetric reference points from centerline and verifies package hardpoints across clay surface sweeps.'
    },
    {
      id: 'eq-scanner',
      name: 'Optical Blue Light 3D Laser Scanner & Metrology Station',
      model: 'High-Density Industrial Metrology Scanner',
      image: '/media/scan-poster.jpg',
      specs: '1,200,000 points/sec · 0.020mm Mesh Accuracy · PolyWorks Metrology Suite',
      description: 'Sub-millimeter structured light digitizer capturing intricate clay styling touches and transferring coordinate point-clouds into live digital models.',
      utility: 'Freezes approved physical clay revisions and passes scan data back to OEM CAD engineers within hours.'
    },
    {
      id: 'eq-oven',
      name: 'Heated 60°C Industrial Styling Clay Warming Chamber',
      model: 'Precision Thermal Clay Conditioner',
      image: '/images/work/studio-19.webp',
      specs: 'Constant 58°C - 62°C Convection · Multi-Tier Slabs · Sulfur-Free Synthetic Clay',
      description: 'Thermal conditioning chamber maintaining synthetic industrial styling clay at pliable consistency for bubble-free application.',
      utility: 'Allows rapid block-out over polyurethane foam substrates without internal air pockets or structural fractures.'
    },
    {
      id: 'eq-buck',
      name: 'Chassis Alignment Buck & Motorcycle Wheelbase Jig',
      model: 'Rigid Frame & Wheelbase Geometry Jig',
      image: '/images/work/motorcycle-aero-buck-jig.webp',
      specs: 'Adjustable Headstock Rake (18°-35°) · Variable Swingarm Datum · Ground Clearance Datum',
      description: 'Rigid steel bed fixture locking steering headstock angles, tire clearances, and ergonomic rider triangle constraints.',
      utility: 'Provides the exact structural hardpoints upon which fuel tanks, fairings, and seat cowl clay are sculpted.'
    },
    {
      id: 'eq-scrapers',
      name: 'Precision Spring Steel Rakes, Japanese Slickers & Scrapers',
      model: 'Master Modeller Styling Tool Suite',
      image: '/images/work/clay-saddle-sidepanel-craft.webp',
      specs: 'Tempered Spring Steel · Serrated Contour Rakes · Flexible Slicker Blades · Radius Gauges',
      description: 'Hand-crafted scraping blades used by master modelers to shave micro-millimeters and refine continuous highlight tension lines.',
      utility: 'Shaves away excess clay to reveal pure highlight reflections that digital computer monitors cannot display.'
    },
    {
      id: 'eq-welder',
      name: 'Tubular Spaceframe Chassis Jig & TIG/MIG Welding Station',
      model: 'Inverter Pulse TIG / MIG Welding Rig',
      image: '/images/work/shelby-cobra-from-above.webp',
      specs: 'Seamless CDS Steel Tubing · 250A Pulse TIG · Precision Rotary Tube Notcher',
      description: 'Fabricates road-testable spaceframe chassis, functional suspension wishbones, and structural subframes for running vehicles.',
      utility: 'Brought to life the custom JAWA 42 build, the BSA Bobber showpiece, and the 1:1 Shelby Cobra capstone prototype.'
    },
    {
      id: 'eq-frp',
      name: 'Composite FRP Tooling, Moulding & Vacuum Bagging Station',
      model: 'Composite Layup & Vacuum Infusion Bench',
      image: '/images/work/work-21.webp',
      specs: 'Multi-Piece Negative Mould Patterns · Epoxy & Vinylester Systems · Vacuum Consolidation',
      description: 'Manufactures lightweight, structural fiber-reinforced polymer bodywork from hand-finished clay master patterns.',
      utility: 'Produces exhibition-grade composite body panels, air dams, and aerodynamic cowls for Auto Expo premiere displays.'
    },
    {
      id: 'eq-lighting',
      name: 'Directional Longitudinal Fluorescent & LED Inspection Tunnel',
      model: 'Continuous Highlight Reflection Array',
      image: '/images/work/clay-coupe-mirror-detail.webp',
      specs: '5000K Daylight Balanced · High CRI 95+ · Parallel Longitudinal Tube Mounting',
      description: 'Casts continuous parallel light bars across compound surfaces to detect minute surface flat spots or highlight kinks.',
      utility: 'Essential inspection rig for validating Class-A surface continuity before client and executive reviews.'
    },
    {
      id: 'eq-dynoc',
      name: 'High-Gloss Metallic Dynoc Film Surface Freeze Rig',
      model: 'Automotive Dynoc Foil Wrapping Rig',
      image: '/images/work/clay-bike-full-tape-blueprint.webp',
      specs: 'Silver Chrome & High-Gloss Wrap Films · Heat-Tension Tools · Magnetic Applicators',
      description: 'Applies stretchable metallic foil over finished styling clay to simulate painted metal and chrome trim.',
      utility: 'Transforms matte brown styling clay into photorealistic showroom finish for OEM executive board sign-offs.'
    },
    {
      id: 'eq-cad',
      name: 'Class-A Alias AutoStudio & KeyShot CGI Workstations',
      model: 'Dual Calibrated 4K Workstations',
      image: '/images/work/studio-16.webp',
      specs: 'Autodesk Alias AutoStudio · KeyShot Pro GPU Engine · Blender Sub-D · Rhino 3D',
      description: 'Processes reverse-engineered laser scans into G2 and G3 continuous NURBS math surfaces ready for OEM tooling and CNC milling.',
      utility: 'Engineers watertight Class-A CAD models ready for 5-axis CNC router gantry milling and production tooling.'
    }
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.route.fragment.subscribe((frag) => {
        if (frag) {
          setTimeout(() => {
            document.getElementById(frag)?.scrollIntoView({ behavior: 'smooth' });
          }, 300);
        }
      });
    }
  }

  toggleEquipment(id: string): void {
    this.openEquipment.update((open) => (open === id ? '' : id));
  }
}
