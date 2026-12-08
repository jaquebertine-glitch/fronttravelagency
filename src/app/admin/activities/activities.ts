import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminActivity } from '../admin.types';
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
  selector: 'app-admin-activities',
  imports: [RouterLink, UiCard, UiBadge, UiButton, UiIcon, UiPagination, UiSkeleton, UiEmptyState],
  templateUrl: './activities.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminActivities {
  private readonly api = inject(AdminApi);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmModalService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;
  protected readonly eur = this.adm.eur;

  protected readonly items = signal<AdminActivity[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  protected readonly type = signal('');
  protected readonly search = signal('');
  protected readonly active = signal('');
  protected readonly sortField = signal<'none' | 'name' | 'price' | 'bookings'>('none');
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');

  protected readonly hasActiveFilters = computed(() => !!(this.type() || this.search() || this.active()));

  protected readonly sortedItems = computed(() => {
    const lang = this.adm.lang();
    const list = [...this.items()];
    const field = this.sortField();
    if (field === 'none') return list;
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      if (field === 'name') return this.adm.l(a.name).localeCompare(this.adm.l(b.name), lang) * dir;
      if (field === 'price') return ((a.price ?? 0) - (b.price ?? 0)) * dir;
      return ((a.bookings_count ?? 0) - (b.bookings_count ?? 0)) * dir;
    });
  });

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.search.set(typeof q['search'] === 'string' ? q['search'] : '');
      this.page.set(1);
      this.load();
    });
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api
      .activities({
        page: this.page(),
        type: this.type(),
        search: this.search(),
        active: this.active(),
        per_page: 20,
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

  protected resetFilters(): void {
    this.type.set('');
    this.active.set('');
    this.search.set('');
    this.filter();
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

  protected toggleSort(field: 'name' | 'price' | 'bookings'): void {
    if (this.sortField() === field) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
  }

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  protected toggle(activity: AdminActivity): void {
    this.api.updateActivity(activity.id, { is_active: !activity.is_active }).subscribe({
      next: (updated) => {
        this.items.update((list) => list.map((a) => (a.id === updated.id ? { ...a, is_active: updated.is_active } : a)));
        this.toast.success(updated.is_active ? this.t('adm.act.toastPublished') : this.t('adm.act.toastHidden'));
      },
      error: () => this.toast.error(this.t('adm.common.updateFailed')),
    });
  }

  protected async remove(activity: AdminActivity): Promise<void> {
    const ok = await this.confirm.ask({
      title: this.t('adm.act.confirmDeleteTitle', { name: this.adm.l(activity.name) }),
      message: this.t('adm.act.confirmDeleteMsg'),
      confirmLabel: this.t('adm.common.delete'),
      tone: 'danger',
    });
    if (!ok) return;

    this.api.deleteActivity(activity.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((a) => a.id !== activity.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.toast.success(this.t('adm.act.toastDeleted'));
      },
      error: () => this.toast.error(this.t('adm.common.deleteFailed')),
    });
  }
}
