import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';

@Component({
  selector: 'app-booking',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './booking.html',
})
export class Booking {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  /** true pour un circuit (libellé « Départ »), false pour une excursion (« Date ») */
  readonly departure = input(false);
  readonly slots = input<string[]>([]);
  readonly subject = input.required<string>();
  /** Identifiant de la fiche, pour ouvrir /booking/:slug */
  readonly slug = input<string>();
  readonly note = input('');
  /** Prix par personne en euros (absent = sur demande) */
  readonly price = input<number>();
  readonly priceNote = input('');
  /** Prix de l'option privée, pour tout le groupe (euros) */
  readonly privatePrice = input<number>();
  protected readonly isPrivate = signal(false);
  readonly email = input('contact@lotusholidays.com');

  protected readonly date = signal('');
  protected readonly slot = linkedSignal(() => this.slots()[0] ?? '');
  protected readonly guests = signal(2);
  protected readonly guestOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  /** Prix de la formule choisie */
  protected readonly current = computed(() => (this.isPrivate() && this.privatePrice() !== undefined ? this.privatePrice() : this.price()));

  protected readonly total = computed(() => {
    const p = this.current();
    if (p === undefined) return this.t('price.onRequest');
    return this.t('price.value', { n: this.isPrivate() ? p : p * this.guests() });
  });

  protected readonly dateLabel = computed(() => this.t(this.departure() ? 'book.departure' : 'book.date'));

  protected readonly queryParams = computed(() => ({
    formula: this.isPrivate() ? 'private' : 'shared',
    date: this.date() || null,
    slot: this.slot() || null,
    guests: this.guests(),
  }));

  protected readonly mailto = computed(() => {
    const t = this.t;
    const lines = [
      `${t('book.mailRequest')} : ${this.subject()}`,
      `${this.dateLabel()} : ${this.date() || t('book.toSpecify')}`,
      ...(this.slot() ? [`${t('book.mailTime')} : ${this.slot()}`] : []),
      `${t('book.mailGuests')} : ${this.guests()}`,
      ...(this.privatePrice() !== undefined ? [`${t('book.format')} : ${t(this.isPrivate() ? 'book.private' : 'book.shared')}`] : []),
    ];
    return `mailto:${this.email()}?subject=${encodeURIComponent(this.subject())}&body=${encodeURIComponent(lines.join('\n'))}`;
  });

  protected onDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
  }

  protected onGuests(event: Event): void {
    this.guests.set(Number((event.target as HTMLSelectElement).value));
  }
}
