import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminAuth } from '../admin-auth.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  protected readonly auth = inject(AdminAuth);
  protected readonly menuOpen = signal(false);

  protected readonly nav = [
    { path: 'dashboard', label: 'Tableau de bord', icon: 'ri-dashboard-line' },
    { path: 'bookings', label: 'Réservations', icon: 'ri-calendar-check-line' },
    { path: 'activities', label: 'Activités', icon: 'ri-map-2-line' },
    { path: 'categories', label: 'Catégories', icon: 'ri-price-tag-3-line' },
    { path: 'messages', label: 'Messages', icon: 'ri-mail-line' },
    { path: 'subscribers', label: 'Newsletter', icon: 'ri-notification-3-line' },
  ];

  protected logout(): void {
    this.auth.logout();
  }
}
