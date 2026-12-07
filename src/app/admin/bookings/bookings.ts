import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AdminApi } from '../admin-api.service';
import { eur } from '../admin.util';
import { AdminBooking, BookingStatus, STATUS_LABELS } from '../admin.types';
import { AdminPagination } from '../shared/admin-pagination';

@Component({
  selector: 'app-admin-bookings',
  imports: [DatePipe, AdminPagination],
  templateUrl: './bookings.html',
})
export class AdminBookings {
  private readonly api = inject(AdminApi);

  protected readonly labels = STATUS_LABELS;
  protected readonly statuses = Object.keys(STATUS_LABELS) as BookingStatus[];
  protected readonly eur = eur;

  protected readonly items = signal<AdminBooking[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  // Filtres
  protected readonly status = signal('');
  protected readonly search = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly sort = signal<'created_at' | 'travel_date'>('created_at');
  private timer?: ReturnType<typeof setTimeout>;

  // Détail / changement de statut
  protected readonly selected = signal<AdminBooking | null>(null);
  protected readonly newStatus = signal<BookingStatus>('confirmed');
  protected readonly note = signal('');
  protected readonly notify = signal(true);
  protected readonly saving = signal(false);
  protected readonly message = signal('');
  protected readonly failure = signal('');

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api
      .bookings({
        page: this.page(),
        status: this.status(),
        search: this.search(),
        from: this.from(),
        to: this.to(),
        sort: this.sort(),
        direction: this.sort() === 'travel_date' ? 'asc' : 'desc',
      })
      .subscribe({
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

  protected setStatus(value: string): void {
    this.status.set(value);
    this.filter();
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.filter(), 350);
  }

  protected onDate(which: 'from' | 'to', event: Event): void {
    (which === 'from' ? this.from : this.to).set((event.target as HTMLInputElement).value);
    this.filter();
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as 'created_at' | 'travel_date');
    this.filter();
  }

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected open(booking: AdminBooking): void {
    this.selected.set(booking);
    this.newStatus.set(booking.status === 'pending' ? 'confirmed' : booking.status);
    this.note.set(booking.admin_note ?? '');
    this.notify.set(true);
    this.failure.set('');
  }

  protected close(): void {
    this.selected.set(null);
  }

  protected save(): void {
    const booking = this.selected();
    if (!booking || this.saving()) return;

    this.saving.set(true);
    this.failure.set('');

    this.api
      .updateBookingStatus(booking.id, { status: this.newStatus(), admin_note: this.note().trim() || null, notify: this.notify() })
      .subscribe({
        next: (updated) => {
          this.items.update((list) => list.map((b) => (b.id === updated.id ? updated : b)));
          this.selected.set(updated);
          this.saving.set(false);
          this.flash('Réservation mise à jour.');
        },
        error: () => {
          this.saving.set(false);
          this.failure.set('La mise à jour a échoué. Réessayez.');
        },
      });
  }

  protected remove(): void {
    const booking = this.selected();
    if (!booking || !window.confirm(`Supprimer définitivement la réservation ${booking.reference} ?`)) return;

    this.api.deleteBooking(booking.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((b) => b.id !== booking.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.selected.set(null);
        this.flash('Réservation supprimée.');
      },
      error: () => this.failure.set('Suppression impossible.'),
    });
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3500);
  }
}
