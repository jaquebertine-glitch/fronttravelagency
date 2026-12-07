import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AdminApi } from '../admin-api.service';
import { AdminSubscriber } from '../admin.types';
import { AdminPagination } from '../shared/admin-pagination';

@Component({
  selector: 'app-admin-subscribers',
  imports: [DatePipe, AdminPagination],
  templateUrl: './subscribers.html',
})
export class AdminSubscribers {
  private readonly api = inject(AdminApi);

  protected readonly items = signal<AdminSubscriber[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly active = signal('');
  protected readonly search = signal('');
  protected readonly message = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api.subscribers({ page: this.page(), active: this.active(), search: this.search() }).subscribe({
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

  /** Télécharge la liste des abonnés actifs au format CSV. */
  protected export(): void {
    this.api.exportSubscribers().subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'abonnes-newsletter.csv';
        link.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.flash('Export impossible.'),
    });
  }

  protected remove(s: AdminSubscriber): void {
    if (!window.confirm(`Supprimer ${s.email} de la liste ?`)) return;

    this.api.deleteSubscriber(s.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((x) => x.id !== s.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.flash('Abonné supprimé.');
      },
      error: () => this.flash('Suppression impossible.'),
    });
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3500);
  }
}
