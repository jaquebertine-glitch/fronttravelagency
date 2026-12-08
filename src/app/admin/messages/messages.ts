import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminMessage } from '../admin.types';
import { UiBadge, UiBadgeTone } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { ConfirmModalService } from '../shared/ui/modal/confirm-modal.service';
import { UiPagination } from '../shared/ui/pagination/ui-pagination';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { ToastService } from '../shared/ui/toast/toast.service';

@Component({
  selector: 'app-admin-messages',
  imports: [DatePipe, UiCard, UiBadge, UiButton, UiIcon, UiPagination, UiSkeleton, UiEmptyState],
  templateUrl: './messages.html',
  styleUrl: './messages.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminMessages {
  private readonly api = inject(AdminApi);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmModalService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  protected readonly statuses: AdminMessage['status'][] = ['new', 'read', 'replied'];

  protected readonly items = signal<AdminMessage[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly status = signal('');
  protected readonly search = signal('');
  protected readonly selected = signal<AdminMessage | null>(null);
  protected readonly hasActiveFilters = computed(() => !!(this.status() || this.search()));
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.status.set(typeof q['status'] === 'string' ? q['status'] : '');
      this.search.set(typeof q['search'] === 'string' ? q['search'] : '');
      this.page.set(1);
      this.load();
    });
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api.messages({ page: this.page(), status: this.status(), search: this.search() }).subscribe({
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
    this.status.set('');
    this.search.set('');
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

  protected goTo(page: number): void {
    this.page.set(page);
    this.load();
  }

  /** Ouvre un message ; un message « nouveau » passe automatiquement à « lu ». */
  protected open(m: AdminMessage): void {
    this.selected.set(m);
    if (m.status === 'new') this.mark(m, 'read', false);
  }

  protected mark(m: AdminMessage, status: AdminMessage['status'], announce = true): void {
    this.api.updateMessage(m.id, status).subscribe({
      next: (updated) => {
        this.items.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        if (this.selected()?.id === updated.id) this.selected.set(updated);
        if (announce) this.toast.success(this.t('adm.msg.toastUpdated'));
      },
      error: () => this.toast.error(this.t('adm.common.updateFailed')),
    });
  }

  protected async remove(m: AdminMessage): Promise<void> {
    const ok = await this.confirm.ask({
      title: this.t('adm.msg.confirmDeleteTitle'),
      message: this.t('adm.msg.confirmDeleteMsg', { name: m.name }),
      confirmLabel: this.t('adm.common.delete'),
      tone: 'danger',
    });
    if (!ok) return;

    this.api.deleteMessage(m.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((x) => x.id !== m.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.selected.set(null);
        this.toast.success(this.t('adm.msg.toastDeleted'));
      },
      error: () => this.toast.error(this.t('adm.common.deleteFailed')),
    });
  }

  protected replyLink(m: AdminMessage): string {
    const subject = `Re: ${this.adm.subjectLabel(m.subject)}`;
    return `mailto:${m.email}?subject=${encodeURIComponent(subject)}`;
  }

  protected toneFor(status: AdminMessage['status']): UiBadgeTone {
    switch (status) {
      case 'new':
        return 'warning';
      case 'read':
        return 'info';
      case 'replied':
        return 'success';
    }
  }
}
