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
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then((m) => m.AdminDashboardPage) },
      { path: 'bookings', loadComponent: () => import('./bookings/bookings').then((m) => m.AdminBookings) },
      { path: 'activities', loadComponent: () => import('./activities/activities').then((m) => m.AdminActivities) },
      { path: 'activities/new', loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm) },
      { path: 'activities/:id', loadComponent: () => import('./activities/activity-form').then((m) => m.AdminActivityForm) },
      { path: 'categories', loadComponent: () => import('./categories/categories').then((m) => m.AdminCategories) },
      { path: 'messages', loadComponent: () => import('./messages/messages').then((m) => m.AdminMessages) },
      { path: 'subscribers', loadComponent: () => import('./subscribers/subscribers').then((m) => m.AdminSubscribers) },
    ],
  },
];
