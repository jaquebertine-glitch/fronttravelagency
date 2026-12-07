import { Component, inject, signal } from '@angular/core';
import { toApiError } from '../../services/api.service';
import { AdminApi } from '../admin-api.service';
import { AdminCategory } from '../admin.types';
import { errorMessages, slugify } from '../admin.util';

@Component({
  selector: 'app-admin-categories',
  templateUrl: './categories.html',
})
export class AdminCategories {
  private readonly api = inject(AdminApi);

  protected readonly items = signal<AdminCategory[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly message = signal('');
  protected readonly problems = signal<string[]>([]);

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
  }

  protected onFr(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.fr.set(value);
    if (this.editing() === 0) this.slug.set(slugify(value));
  }

  protected save(): void {
    if (!this.slug().trim() || !this.fr().trim() || !this.en().trim()) {
      this.problems.set(['L’identifiant et le nom en français et en anglais sont obligatoires.']);
      return;
    }

    const body = {
      slug: this.slug().trim(),
      label: { fr: this.fr().trim(), en: this.en().trim() },
      sort_order: Number(this.order()) || 0,
    };
    const id = this.editing();
    const request = id ? this.api.updateCategory(id, body) : this.api.createCategory(body);

    request.subscribe({
      next: () => {
        this.editing.set(null);
        this.flash('Catégorie enregistrée.');
        this.load();
      },
      error: (e) => {
        const err = toApiError(e);
        this.problems.set(err.status === 422 ? errorMessages(err.fields) : ['Enregistrement impossible.']);
      },
    });
  }

  protected remove(c: AdminCategory): void {
    if (!window.confirm(`Supprimer la catégorie « ${c.label.fr} » ? Les activités ne sont pas supprimées.`)) return;

    this.api.deleteCategory(c.id).subscribe({
      next: () => {
        this.flash('Catégorie supprimée.');
        this.load();
      },
      error: () => this.flash('Suppression impossible.'),
    });
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3500);
  }
}
