import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminBooking, BookingStatus, STATUS_LABELS } from '../admin.types';
import { UiBadge, UiBadgeTone } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiFormField } from '../shared/ui/form-field/ui-form-field';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { ConfirmModalService } from '../shared/ui/modal/confirm-modal.service';
import { UiPagination } from '../shared/ui/pagination/ui-pagination';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { UiTextarea } from '../shared/ui/textarea/ui-textarea';
import { ToastService } from '../shared/ui/toast/toast.service';

@Component({
  selector: 'app-admin-bookings',
  imports: [
    DatePipe,
    RouterLink,
    UiCard,
    UiBadge,
    UiButton,
    UiIcon,
    UiPagination,
    UiSkeleton,
    UiEmptyState,
    UiFormField,
    UiTextarea,
  ],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBookings {
  private readonly api = inject(AdminApi);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmModalService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;
  protected readonly eur = this.adm.eur;

  protected readonly statuses = Object.keys(STATUS_LABELS) as BookingStatus[];
  protected readonly notePresets = computed(() => {
    this.adm.lang();
    return [
      this.t('adm.bk.preset1'),
      this.t('adm.bk.preset2'),
      this.t('adm.bk.preset3'),
      this.t('adm.bk.preset4'),
    ];
  });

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
  protected readonly direction = signal<'asc' | 'desc'>('desc');
  protected readonly hasActiveFilters = computed(
    () => !!(this.status() || this.search() || this.from() || this.to()),
  );
  protected readonly countLabel = computed(() => {
    const n = this.total();
    return this.t(n > 1 ? 'adm.bk.countMany' : 'adm.bk.countOne', { n });
  });
  private timer?: ReturnType<typeof setTimeout>;

  // Détail / changement de statut
  protected readonly selected = signal<AdminBooking | null>(null);
  protected readonly newStatus = signal<BookingStatus>('confirmed');
  protected readonly note = signal('');
  protected readonly notify = signal(true);
  protected readonly saving = signal(false);
  protected readonly failure = signal('');

  constructor() {
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((q) => {
      const nextStatus = typeof q['status'] === 'string' ? q['status'] : '';
      const nextSearch = typeof q['search'] === 'string' ? q['search'] : '';
      this.status.set(nextStatus);
      this.search.set(nextSearch);
      this.page.set(1);
      this.load();
    });

    let initialized = false;
    effect(() => {
      this.adm.lang();
      if (!initialized) {
        initialized = true;
        return;
      }
      this.load();
    });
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
        direction: this.direction(),
      })
      .subscribe({
        next: (p) => {
          this.items.set(p.items);
          this.page.set(p.page);
          this.lastPage.set(p.lastPage);
          this.total.set(p.total);
          const cur = this.selected();
          if (cur) {
            const refreshed = p.items.find((b) => b.id === cur.id);
            if (refreshed) this.selected.set(refreshed);
          }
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

  protected resetFilters(): void {
    this.status.set('');
    this.search.set('');
    this.from.set('');
    this.to.set('');
    this.sort.set('created_at');
    this.direction.set('desc');
    this.filter();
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

  protected clearSearch(): void {
    clearTimeout(this.timer);
    this.search.set('');
    this.filter();
  }

  protected onDate(which: 'from' | 'to', event: Event): void {
    (which === 'from' ? this.from : this.to).set((event.target as HTMLInputElement).value);
    this.filter();
  }

  protected toggleSort(field: 'created_at' | 'travel_date'): void {
    if (this.sort() === field) {
      this.direction.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sort.set(field);
      this.direction.set(field === 'travel_date' ? 'asc' : 'desc');
    }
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
      .updateBookingStatus(booking.id, {
        status: this.newStatus(),
        admin_note: this.note().trim() || null,
        notify: this.notify(),
      })
      .subscribe({
        next: (updated) => {
          this.items.update((list) => list.map((b) => (b.id === updated.id ? updated : b)));
          this.selected.set(updated);
          this.saving.set(false);
          this.toast.success(this.t('adm.bk.toastUpdated', { ref: updated.reference }));
        },
        error: () => {
          this.saving.set(false);
          this.failure.set(this.t('adm.bk.errUpdateInline'));
          this.toast.error(this.t('adm.bk.errUpdateToast'));
        },
      });
  }

  protected async remove(): Promise<void> {
    const booking = this.selected();
    if (!booking) return;

    const ok = await this.confirm.ask({
      title: this.t('adm.bk.confirmDeleteTitle', { ref: booking.reference }),
      message: this.t('adm.bk.confirmDeleteMsg', {
        name: `${booking.customer.first_name} ${booking.customer.last_name}`,
      }),
      confirmLabel: this.t('adm.common.delete'),
      tone: 'danger',
    });
    if (!ok) return;

    this.api.deleteBooking(booking.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((b) => b.id !== booking.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.selected.set(null);
        this.toast.success(this.t('adm.bk.toastDeleted'));
      },
      error: () => {
        this.failure.set(this.t('adm.common.deleteFailed'));
        this.toast.error(this.t('adm.common.deleteFailed'));
      },
    });
  }

  protected toneFor(status: BookingStatus): UiBadgeTone {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'danger';
      case 'completed':
        return 'info';
    }
  }
}
