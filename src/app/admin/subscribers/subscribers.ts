import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AdminApi } from '../admin-api.service';
import { AdminSubscriber } from '../admin.types';
import { UiBadge } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { ConfirmModalService } from '../shared/ui/modal/confirm-modal.service';
import { UiPagination } from '../shared/ui/pagination/ui-pagination';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { ToastService } from '../shared/ui/toast/toast.service';

@Component({
  selector: 'app-admin-subscribers',
  imports: [DatePipe, UiCard, UiBadge, UiButton, UiIcon, UiPagination, UiSkeleton, UiEmptyState],
  templateUrl: './subscribers.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSubscribers {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmModalService);

  protected readonly items = signal<AdminSubscriber[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly exporting = signal(false);
  protected readonly error = signal(false);
  protected readonly active = signal('');
  protected readonly search = signal('');
  protected readonly hasActiveFilters = computed(() => !!(this.active() || this.search()));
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

  protected resetFilters(): void {
    this.active.set('');
    this.search.set('');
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

  /** Télécharge la liste des abonnés actifs au format CSV. */
  protected export(): void {
    if (this.exporting()) return;
    this.exporting.set(true);

    this.api.exportSubscribers().subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'abonnes-newsletter.csv';
        link.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.toast.success('Export CSV téléchargé.');
      },
      error: () => {
        this.exporting.set(false);
        this.toast.error('Export impossible.');
      },
    });
  }

  protected async remove(s: AdminSubscriber): Promise<void> {
    const ok = await this.confirm.ask({
      title: 'Supprimer cet abonné ?',
      message: `L’adresse ${s.email} sera définitivement retirée de la liste newsletter.`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    });
    if (!ok) return;

    this.api.deleteSubscriber(s.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((x) => x.id !== s.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.toast.success('Abonné supprimé.');
      },
      error: () => this.toast.error('Suppression impossible.'),
    });
  }
}
