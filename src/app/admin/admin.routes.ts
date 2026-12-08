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
        data: { breadcrumbKey: 'adm.nav.dashboard' },
        loadComponent: () => import('./dashboard/dashboard').then((m) => m.AdminDashboardPage),
      },
      {
        path: 'bookings',
        data: { breadcrumbKey: 'adm.nav.bookings' },
        loadComponent: () => import('./bookings/bookings').then((m) => m.AdminBookings),
      },
      {
        path: 'bookings/new',
        data: { breadcrumbKey: 'adm.nav.bookingNew', parent: { labelKey: 'adm.nav.bookings', link: '/admin/bookings' } },
        loadComponent: () => import('./bookings/booking-form').then((m) => m.AdminBookingForm),
      },
      {
        path: 'bookings/:id',
        data: { breadcrumbKey: 'adm.nav.bookingEdit', parent: { labelKey: 'adm.nav.bookings', link: '/admin/bookings' } },
        loadComponent: () => import('./bookings/booking-form').then((m) => m.AdminBookingForm),
      },
      {
        path: 'activities',
        data: { breadcrumbKey: 'adm.nav.activities' },
        loadComponent: () => import('./activities/activities').then((m) => m.AdminActivities),
      },
      {
        path: 'activities/new',
        data: { breadcrumbKey: 'adm.nav.activityNew', parent: { labelKey: 'adm.nav.activities', link: '/admin/activities' } },
        loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm),
      },
      {
        path: 'activities/:id',
        data: { breadcrumbKey: 'adm.nav.activityEdit', parent: { labelKey: 'adm.nav.activities', link: '/admin/activities' } },
        loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm),
      },
      {
        path: 'categories',
        data: { breadcrumbKey: 'adm.nav.categories' },
        loadComponent: () => import('./categories/categories').then((m) => m.AdminCategories),
      },
      {
        path: 'messages',
        data: { breadcrumbKey: 'adm.nav.messages' },
        loadComponent: () => import('./messages/messages').then((m) => m.AdminMessages),
      },
      {
        path: 'subscribers',
        data: { breadcrumbKey: 'adm.nav.subscribers' },
        loadComponent: () => import('./subscribers/subscribers').then((m) => m.AdminSubscribers),
      },
    ],
  },
];
