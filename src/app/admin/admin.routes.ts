import { Routes } from '@angular/router';
import { adminGuard } from './admin-auth.service';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((m) => m.AdminLogin),
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () => import('./layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        data: { breadcrumb: 'Tableau de bord' },
        loadComponent: () => import('./dashboard/dashboard').then((m) => m.AdminDashboardPage),
      },
      {
        path: 'bookings',
        data: { breadcrumb: 'Réservations' },
        loadComponent: () => import('./bookings/bookings').then((m) => m.AdminBookings),
      },
      {
        path: 'bookings/new',
        data: { breadcrumb: 'Nouvelle réservation', parent: { label: 'Réservations', link: '/admin/bookings' } },
        loadComponent: () => import('./bookings/booking-form').then((m) => m.AdminBookingForm),
      },
      {
        path: 'bookings/:id',
        data: { breadcrumb: 'Modifier la réservation', parent: { label: 'Réservations', link: '/admin/bookings' } },
        loadComponent: () => import('./bookings/booking-form').then((m) => m.AdminBookingForm),
      },
      {
        path: 'activities',
        data: { breadcrumb: 'Activités' },
        loadComponent: () => import('./activities/activities').then((m) => m.AdminActivities),
      },
      {
        path: 'activities/new',
        data: { breadcrumb: 'Nouvelle activité', parent: { label: 'Activités', link: '/admin/activities' } },
        loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm),
      },
      {
        path: 'activities/:id',
        data: { breadcrumb: 'Modifier l’activité', parent: { label: 'Activités', link: '/admin/activities' } },
        loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm),
      },
      {
        path: 'categories',
        data: { breadcrumb: 'Catégories' },
        loadComponent: () => import('./categories/categories').then((m) => m.AdminCategories),
      },
      {
        path: 'messages',
        data: { breadcrumb: 'Messages' },
        loadComponent: () => import('./messages/messages').then((m) => m.AdminMessages),
      },
      {
        path: 'subscribers',
        data: { breadcrumb: 'Newsletter' },
        loadComponent: () => import('./subscribers/subscribers').then((m) => m.AdminSubscribers),
      },
    ],
  },
];
