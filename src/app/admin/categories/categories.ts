import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toApiError } from '../../services/api.service';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminCategory } from '../admin.types';
import { errorMessages, slugify } from '../admin.util';
import { UiBadge } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiFormField } from '../shared/ui/form-field/ui-form-field';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { ConfirmModalService } from '../shared/ui/modal/confirm-modal.service';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { ToastService } from '../shared/ui/toast/toast.service';

@Component({
  selector: 'app-admin-categories',
  imports: [UiCard, UiBadge, UiButton, UiIcon, UiSkeleton, UiEmptyState, UiFormField],
  templateUrl: './categories.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCategories {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmModalService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  protected readonly items = signal<AdminCategory[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal(false);
  protected readonly search = signal('');
  protected readonly problems = signal<string[]>([]);

  protected readonly filteredItems = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(
      (c) =>
        c.label.fr.toLowerCase().includes(q) ||
        c.label.en.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q),
    );
  });

  /** null = formulaire fermé ; 0 = nouvelle catégorie ; sinon id en cours de modification */
  protected readonly editing = signal<number | null>(null);
  protected readonly slug = signal('');
  protected readonly fr = signal('');
  protected readonly en = signal('');
  protected readonly order = signal('0');

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.api.categories().subscribe({
      next: (list) => {
        this.items.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  protected add(): void {
    this.editing.set(0);
    this.slug.set('');
    this.fr.set('');
    this.en.set('');
    this.order.set(String(this.items().length + 1));
    this.problems.set([]);
  }

  protected edit(c: AdminCategory): void {
    this.editing.set(c.id);
    this.slug.set(c.slug);
    this.fr.set(c.label.fr);
    this.en.set(c.label.en);
    this.order.set(String(c.sort_order));
    this.problems.set([]);
  }

  protected cancel(): void {
    this.editing.set(null);
    this.problems.set([]);
  }

  protected onFr(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.fr.set(value);
    if (this.editing() === 0) this.slug.set(slugify(value));
  }

  protected save(): void {
    if (this.saving()) return;
    if (!this.slug().trim() || !this.fr().trim() || !this.en().trim()) {
      this.problems.set([this.t('adm.cat.valReq')]);
      return;
    }

    this.saving.set(true);
    this.problems.set([]);

    const body = {
      slug: this.slug().trim(),
      label: { fr: this.fr().trim(), en: this.en().trim() },
      sort_order: Number(this.order()) || 0,
    };
    const id = this.editing();
    const request = id ? this.api.updateCategory(id, body) : this.api.createCategory(body);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.toast.success(id ? this.t('adm.cat.toastUpdated') : this.t('adm.cat.toastCreated'));
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        const err = toApiError(e);
        this.problems.set(err.status === 422 ? errorMessages(err.fields) : [this.t('adm.common.saveError')]);
      },
    });
  }

  protected async remove(c: AdminCategory): Promise<void> {
    const ok = await this.confirm.ask({
      title: this.t('adm.cat.confirmDeleteTitle', { name: this.adm.l(c.label) }),
      message: this.t('adm.cat.confirmDeleteMsg'),
      confirmLabel: this.t('adm.common.delete'),
      tone: 'danger',
    });
    if (!ok) return;

    this.api.deleteCategory(c.id).subscribe({
      next: () => {
        this.toast.success(this.t('adm.cat.toastDeleted'));
        this.load();
      },
      error: () => this.toast.error(this.t('adm.common.deleteFailed')),
    });
  }
}
