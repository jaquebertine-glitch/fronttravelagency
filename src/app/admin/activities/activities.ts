import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { eur } from '../admin.util';
import { AdminActivity } from '../admin.types';
import { AdminPagination } from '../shared/admin-pagination';

@Component({
  selector: 'app-admin-activities',
  imports: [RouterLink, AdminPagination],
  templateUrl: './activities.html',
})
export class AdminActivities {
  private readonly api = inject(AdminApi);
  protected readonly eur = eur;

  protected readonly items = signal<AdminActivity[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly message = signal('');

  protected readonly type = signal('');
  protected readonly search = signal('');
  protected readonly active = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api.activities({ page: this.page(), type: this.type(), search: this.search(), active: this.active(), per_page: 20 }).subscribe({
      next: (p) => {
        this.items.set(p.items);
        this.page.set(p.page);
        this.lastPage.set(p.lastPage);
        this.total.set(p.total);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  protected filter(): void {
    this.page.set(1);
    this.load();
  }

  protected setType(value: string): void {
    this.type.set(value);
    this.filter();
  }

  protected setActive(value: string): void {
    this.active.set(value);
    this.filter();
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.filter(), 350);
  }

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected toggle(activity: AdminActivity): void {
    this.api.updateActivity(activity.id, { is_active: !activity.is_active }).subscribe({
      next: (updated) => {
        this.items.update((list) => list.map((a) => (a.id === updated.id ? { ...a, is_active: updated.is_active } : a)));
        this.flash(updated.is_active ? 'Activité mise en ligne.' : 'Activité masquée du site.');
      },
      error: () => this.flash('Modification impossible.'),
    });
  }

  protected remove(activity: AdminActivity): void {
    if (!window.confirm(`Supprimer « ${activity.name.fr} » ? Les réservations existantes sont conservées.`)) return;

    this.api.deleteActivity(activity.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((a) => a.id !== activity.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.flash('Activité supprimée.');
      },
      error: () => this.flash('Suppression impossible.'),
    });
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3500);
  }
}
