import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AdminApi } from '../admin-api.service';
import { AdminMessage, MESSAGE_STATUS_LABELS, SUBJECT_LABELS } from '../admin.types';
import { AdminPagination } from '../shared/admin-pagination';

@Component({
  selector: 'app-admin-messages',
  imports: [DatePipe, AdminPagination],
  templateUrl: './messages.html',
})
export class AdminMessages {
  private readonly api = inject(AdminApi);

  protected readonly statusLabels = MESSAGE_STATUS_LABELS;
  protected readonly subjectLabels = SUBJECT_LABELS;
  protected readonly statuses = Object.keys(MESSAGE_STATUS_LABELS) as AdminMessage['status'][];

  protected readonly items = signal<AdminMessage[]>([]);
  protected readonly page = signal(1);
  protected readonly lastPage = signal(1);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly status = signal('');
  protected readonly search = signal('');
  protected readonly selected = signal<AdminMessage | null>(null);
  protected readonly message = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.load();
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
        if (announce) this.flash('Statut mis à jour.');
      },
      error: () => this.flash('Modification impossible.'),
    });
  }

  protected remove(m: AdminMessage): void {
    if (!window.confirm('Supprimer ce message ?')) return;

    this.api.deleteMessage(m.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((x) => x.id !== m.id));
        this.total.update((n) => Math.max(0, n - 1));
        this.selected.set(null);
        this.flash('Message supprimé.');
      },
      error: () => this.flash('Suppression impossible.'),
    });
  }

  protected replyLink(m: AdminMessage): string {
    const subject = `Re: ${SUBJECT_LABELS[m.subject]}`;
    return `mailto:${m.email}?subject=${encodeURIComponent(subject)}`;
  }

  private flash(text: string): void {
    this.message.set(text);
    setTimeout(() => this.message.set(''), 3500);
  }
}
