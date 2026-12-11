import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'circuits',
    data: { tab: 'circuits' },
    loadComponent: () => import('./pages/tours/tours').then((m) => m.Tours),
  },
  {
    path: 'excursions',
    data: { tab: 'excursions' },
    loadComponent: () => import('./pages/tours/tours').then((m) => m.Tours),
  },
  {
    path: 'circuits/:slug',
    loadComponent: () => import('./pages/circuit-details/circuit-details').then((m) => m.CircuitDetails),
  },
  {
    path: 'excursions/:slug',
    loadComponent: () => import('./pages/excursion-details/excursion-details').then((m) => m.ExcursionDetails),
  },
  {
    path: 'booking',
    loadComponent: () => import('./pages/booking-page/booking-page').then((m) => m.BookingPage),
  },
  {
    path: 'booking/:slug',
    loadComponent: () => import('./pages/booking-page/booking-page').then((m) => m.BookingPage),
  },
  {
    path: 'gallery',
    loadComponent: () => import('./pages/gallery/gallery').then((m) => m.GalleryPage),
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
