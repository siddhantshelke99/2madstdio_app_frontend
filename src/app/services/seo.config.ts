import { ANALYTICS_CONFIG } from '../../environments/analytics.config';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface RouteSeoMeta {
  title: string;
  description: string;
  /** Normalized route path relative to canonical origin, or null for non-indexable admin pages. */
  canonicalPath: string | null;
  robots: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  breadcrumbs?: BreadcrumbItem[];
  pageType?: 'WebPage' | 'ContactPage' | 'CollectionPage';
  includeSiteGraph?: boolean;
  includeCourseCatalog?: boolean;
  includeStudioServices?: boolean;
  includeStudioKitService?: boolean;
}

export const SITE_ORIGIN = ANALYTICS_CONFIG.siteUrl.replace(/\/+$/, '');

export const SITE_IDENTITY = {
  brandName: '2NOMADS',
  alternateName: '2NOMADS — Transportation Design Studio & Academy',
  legalName: 'VN VIDYUT PRIVATE LIMITED',
  siteUrl: `${SITE_ORIGIN}/`,
  email: 'dkoren@2nomadstudio.com',
  telephone: '+91-73859-33321',
  landline: '+91-20-2712-8267',
  whatsappUrl: 'https://wa.me/917385933321',
  logoUrl: `${SITE_ORIGIN}/favicon.svg`,
  defaultImageUrl: `${SITE_ORIGIN}/media/hero-bg.jpg`,
  defaultImageAlt: '2NOMADS Transportation Design Studio & Academy in Bhosari MIDC, Pune',
  address: {
    streetAddress:
      'MSEI, Plot No. T-153/1, Mahasainik Industrial Estate Rd, opp. to Philips company, T Block, MIDC, Bhosari',
    addressLocality: 'Pune',
    addressRegion: 'Maharashtra',
    postalCode: '411026',
    addressCountry: 'IN',
  },
} as const;

export interface VerifiedCourseSchemaInput {
  name: string;
  description: string;
  durationWeeks: number;
  priceInr: number;
  mode: 'Offline' | 'Hybrid';
}

export const VERIFIED_COURSES: VerifiedCourseSchemaInput[] = [
  {
    name: 'Transportation Design',
    description:
      'Concept sketching, vehicle proportions, automotive packaging ergonomics, CMF, and full vehicle styling portfolio development.',
    durationWeeks: 12,
    priceInr: 65000,
    mode: 'Hybrid',
  },
  {
    name: 'Clay Modelling',
    description:
      'Hands-on automotive industrial styling clay sculpting on armature and bucks, surface tension control, templates, and symmetry sign-off.',
    durationWeeks: 8,
    priceInr: 75000,
    mode: 'Offline',
  },
  {
    name: 'Digital Sculpting',
    description:
      '3D automotive NURBS, CAS surfacing, Sub-D form exploration, zebra reflection evaluation, and Class-A surface fundamentals.',
    durationWeeks: 10,
    priceInr: 60000,
    mode: 'Hybrid',
  },
  {
    name: '3D Scanning & Reverse Engineering',
    description:
      'Structured-light 3D scanning of physical clay models and vehicle components with point-cloud cleanup and scan-to-CAD surfacing.',
    durationWeeks: 4,
    priceInr: 45000,
    mode: 'Offline',
  },
  {
    name: 'Prototype — Show & Working',
    description:
      'Show vehicle and functional prototype fabrication covering armature, CNC patterns, fiberglass/composite body panels, and assembly.',
    durationWeeks: 12,
    priceInr: 85000,
    mode: 'Offline',
  },
  {
    name: 'Master Classes Season 01: Concept to Prototype',
    description:
      '16-week comprehensive transportation design fellowship spanning ideation sketches, physical clay sculpting, digital surfacing, and prototype delivery.',
    durationWeeks: 16,
    priceInr: 120000,
    mode: 'Hybrid',
  },
];

const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const ROUTE_SEO_REGISTRY: Record<string, RouteSeoMeta> = {
  '/': {
    title: '2NOMADS — Transportation Design Studio & Academy in Pune, India',
    description:
      'Transportation design studio & automotive academy in Bhosari MIDC, Pune. Clay modelling, Class-A digital sculpting, 3D scanning & OEM prototypes.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/media/hero-bg.jpg`,
    ogImageAlt: '2NOMADS Transportation Design Studio & Academy workshop in Pune, India',
    pageType: 'WebPage',
    includeSiteGraph: true,
    includeCourseCatalog: true,
    includeStudioServices: true,
  },
  '/studio': {
    title: 'Automotive Clay Modelling & Prototyping Services | 2NOMADS Pune',
    description:
      'OEM automotive clay modelling, full-scale prototypes, Class-A digital sculpting, 3D scanning & reverse engineering studio in Bhosari MIDC, Pune.',
    canonicalPath: '/studio',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/gallery/full-scale-clay-coupe-studio.jpg`,
    ogImageAlt: 'Hand-sculpted full-scale automotive clay model inside 2NOMADS Studio Pune',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Studio Services', path: '/studio' },
    ],
    pageType: 'WebPage',
    includeStudioServices: true,
  },
  '/build-your-studio': {
    title: 'Build Your Studio With Us | Turnkey Studio Setup | 2NOMADS Pune',
    description:
      'Turnkey automotive clay, CAD, and prototyping studio builds for colleges and OEMs. End-to-end design, lighting, installation, and training by 2NOMADS Pune.',
    canonicalPath: '/build-your-studio',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/gallery/full-scale-clay-coupe-studio.jpg`,
    ogImageAlt: 'Real full-scale automotive clay design studio floor built and operated by 2NOMADS',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Studio', path: '/studio' },
      { name: 'Build Your Studio', path: '/build-your-studio' },
    ],
    pageType: 'WebPage',
    includeStudioKitService: true,
  },
  '/academy': {
    title: '2NOMADS Academy — Automotive Design & Clay Modelling Courses in Pune',
    description:
      'Practical studio-bench courses in Transportation Design, Automotive Clay Modelling, Digital Sculpting, 3D Scanning & Prototype Development at 2NOMADS Pune.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/gallery/work-14.jpg`,
    ogImageAlt: '2NOMADS Academy hands-on transportation design and clay modelling training bench',
    pageType: 'WebPage',
    includeCourseCatalog: true,
  },
  '/master-class': {
    title: 'Master Classes Season 01: Concept to Prototype | 2NOMADS Pune',
    description:
      '16-week hands-on automotive design master class in Bhosari, Pune. Take the Maxi EV Scooter from concept sketch and clay to running prototype.',
    canonicalPath: '/master-class',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/home/maxi-ev-scooter.webp`,
    ogImageAlt: 'Red Maxi EV scooter on its side stand, seen from the front left',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Master Classes Season 01', path: '/master-class' },
    ],
    pageType: 'WebPage',
  },
  '/register': {
    title: 'Apply for Master Classes Season 01 | 2NOMADS',
    description:
      'Apply for 2NOMADS Master Classes Season 01 in Pune and take the Maxi EV Scooter from first sketch to running prototype.',
    canonicalPath: '/register',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/home/maxi-ev-scooter.webp`,
    ogImageAlt: 'Red Maxi EV scooter, the Season 01 student build',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Apply & Register', path: '/register' },
    ],
    pageType: 'WebPage',
    includeCourseCatalog: true,
  },
  '/gallery': {
    title: 'Automotive Clay Models, Prototypes & Concept Gallery | 2NOMADS',
    description:
      'Browse automotive clay models, motorcycle scale bucks, EV concepts, CAD prototypes, and reverse engineering projects crafted at 2NOMADS Studio Pune.',
    canonicalPath: '/gallery',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/gallery/bsa-bobber-350-show.jpg`,
    ogImageAlt: '2NOMADS automotive and motorcycle clay modelling and prototype portfolio showcase',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Gallery', path: '/gallery' },
    ],
    pageType: 'CollectionPage',
  },
  '/careers': {
    title: 'Automotive Design & Clay Modeller Careers in Pune | 2NOMADS',
    description:
      'Explore career openings and studio internships in automotive clay modelling, digital CAS sculpting, and prototype engineering at 2NOMADS Studio in Pune, India.',
    canonicalPath: '/careers',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/images/gallery/studio-13.jpg`,
    ogImageAlt: '2NOMADS Transportation Design Studio career opportunities in Bhosari MIDC, Pune',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Careers', path: '/careers' },
    ],
    pageType: 'CollectionPage',
  },
  '/contact': {
    title: 'Contact 2NOMADS Studio & Academy — Bhosari MIDC, Pune',
    description:
      'Contact 2NOMADS in Bhosari MIDC, Pune for OEM automotive clay modelling, prototype builds, studio equipment, or academy admissions: +91 73859 33321.',
    canonicalPath: '/contact',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/media/hero-bg.jpg`,
    ogImageAlt: '2NOMADS Studio & OEM Contact Desk at Bhosari MIDC, Pune',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    pageType: 'ContactPage',
  },
  '/privacy-policy': {
    title: 'Privacy Policy & Data Deletion | 2NOMADS — VN VIDYUT PRIVATE LIMITED',
    description:
      'Read the Privacy Policy, inquiry communication terms, and personal data deletion procedure for 2NOMADS (VN VIDYUT PRIVATE LIMITED) in Pune, India.',
    canonicalPath: '/privacy-policy',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_ORIGIN}/media/hero-bg.jpg`,
    ogImageAlt: '2NOMADS Privacy Policy & Data Deletion documentation',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
    pageType: 'WebPage',
  },
};

export const ADMIN_NOINDEX_META: RouteSeoMeta = {
  title: 'Admin Console | 2NOMADS',
  description: 'Internal studio operations console.',
  canonicalPath: null,
  robots: 'noindex, nofollow, noarchive',
  ogType: 'website',
  ogImage: `${SITE_ORIGIN}/media/hero-bg.jpg`,
  ogImageAlt: '2NOMADS Admin Console',
};
