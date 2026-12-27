import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: '2NOMADS — Transportation Design Studio & Academy in Pune, India',
  },
  {
    path: 'studio',
    loadComponent: () => import('./pages/studio/studio.component').then((m) => m.StudioPageComponent),
    title: 'Automotive Clay Modelling & Prototyping Services | 2NOMADS Pune',
  },
  {
    path: 'build-your-studio',
    loadComponent: () => import('./pages/build-studio/build-studio.component').then((m) => m.BuildStudioPageComponent),
    title: 'Build Your Studio With Us | Turnkey Studio Setup | 2NOMADS Pune',
  },
  {
    path: 'studio-kit',
    redirectTo: 'build-your-studio',
  },
  {
    path: 'services',
    redirectTo: 'studio',
  },
  {
    path: 'academy',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: '2NOMADS Academy — Automotive Design & Clay Modelling Courses in Pune',
  },
  {
    path: 'master-class',
    loadComponent: () => import('./pages/master-class/master-class.component').then((m) => m.MasterClassPageComponent),
    title: 'Master Classes Season 01: Concept to Prototype | 2NOMADS Pune',
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterPageComponent),
    title: 'Apply for Master Classes Season 01 | 2NOMADS',
  },
  {
    path: 'gallery',
    loadComponent: () => import('./pages/gallery/gallery.component').then((m) => m.GalleryComponent),
    title: 'Automotive Clay Models, Prototypes & Concept Gallery | 2NOMADS',
  },
  {
    path: 'careers',
    loadComponent: () => import('./pages/careers/careers.component').then((m) => m.CareersComponent),
    title: 'Automotive Design & Clay Modeller Careers in Pune | 2NOMADS',
  },
  {
    path: 'career',
    redirectTo: 'careers',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactPageComponent),
    title: 'Contact 2NOMADS Studio & Academy — Bhosari MIDC, Pune',
  },
  {
    path: 'privacy-policy',
    loadComponent: () => import('./pages/legal/privacy-policy.component').then((m) => m.PrivacyPolicyPageComponent),
    title: 'Privacy Policy & Data Deletion | 2NOMADS — VN VIDYUT PRIVATE LIMITED',
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
