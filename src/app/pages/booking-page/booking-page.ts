import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Circuit, Excursion, Fact, inCategory } from '../../data/tours.data';
import { I18n, LText } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { ApiService, toApiError } from '../../services/api.service';
import { BookingPayload, BookingResponse } from '../../services/api.types';
import { CatalogService } from '../../services/catalog.service';

interface BookItem {
  slug: string;
  kind: 'excursion' | 'circuit';
  name: LText;
  description: LText;
  image: string;
  /** Lieu (excursion) ou trajet (circuit), déjà texte bilingue */
  place: LText;
  /** Clé i18n du badge : durée de l'excursion ou nombre de jours */
  badge: { key: string; n?: number };
  facts: Fact[];
  highlights: LText[];
  notes: LText[];
  exc?: Excursion;
  price?: number;
  /** Tarif de l'option privée, pour tout le groupe */
  privatePrice?: number;
  slots: string[];
}

interface Details {
  first: string;
  last: string;
  email: string;
  phone: string;
  hotel: string;
  notes: string;
}

/** Excursions et circuits du catalogue (API ou données statiques) sous une même forme. */
function buildItems(excursions: Excursion[], circuits: Circuit[]): BookItem[] {
  return [
    ...excursions.map((e): BookItem => ({
      slug: e.slug,
      kind: 'excursion',
      name: e.name,
      description: e.description,
      image: e.image,
      place: e.place,
      badge: { key: 'dur.' + e.duration },
      facts: e.facts,
      highlights: e.highlights,
      notes: e.notes,
      exc: e,
      price: e.price,
      privatePrice: e.private,
      slots: e.slots ?? (e.duration === 'full' ? ['08:30'] : ['09:00', '14:00']),
    })),
    ...circuits.map((c): BookItem => ({
      slug: c.slug,
      kind: 'circuit',
      name: c.name,
      description: c.description,
      image: c.image,
      place: { fr: c.route.map((r) => r.fr).join(' → '), en: c.route.map((r) => r.en).join(' → ') },
      badge: { key: 'circuit.days', n: c.days },
      facts: c.facts,
      highlights: c.highlights,
      notes: c.notes,
      price: c.price,
      slots: [],
    })),
  ];
}

@Component({
  selector: 'app-booking-page',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './booking-page.html',
})
export class BookingPage {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly api = inject(ApiService);
  protected readonly catalog = inject(CatalogService);
  protected readonly items = computed(() => buildItems(this.catalog.excursions(), this.catalog.circuits()));
  protected readonly l = this.i18n.l;

  /** Paramètres de route et de requête (voir withComponentInputBinding) */
  readonly slug = input<string>();
  readonly formula = input<string>();
  readonly date = input<string>();
  readonly slot = input<string>();
  readonly guests = input<string>();

  /** Filtres de la grille d'activités */
  protected readonly chips = computed(() => [
    { slug: 'all', label: null as LText | null, key: 'chips.all' },
    ...this.catalog.categories().map((c) => ({ slug: c.slug, label: c.label as LText | null, key: '' })),
    { slug: 'circuits', label: null as LText | null, key: 'bk.groupCir' },
  ]);
  protected readonly filter = signal('all');
  protected readonly query = signal('');
  /** Liste ouverte : vrai tant qu'aucune activité n'est choisie (ou si le client veut en changer) */
  protected readonly choosing = linkedSignal(() => !this.items().some((i) => i.slug === this.slug()));
  protected readonly visibleItems = computed(() => {
    const f = this.filter();
    const q = this.query().trim().toLowerCase();
    let list = this.items();
    if (f === 'circuits') list = this.items().filter((i) => i.kind === 'circuit');
    else if (f !== 'all') list = this.items().filter((i) => i.exc && inCategory(i.exc, f));
    if (q) list = list.filter((i) => `${i.name.fr} ${i.name.en} ${i.place.fr} ${i.place.en}`.toLowerCase().includes(q));
    return list;
  });
  protected readonly today = new Date().toISOString().slice(0, 10);

  protected readonly step = signal<1 | 2 | 3>(1);
  protected readonly done = signal(false);
  protected readonly reference = signal('');
  protected readonly copiedRef = signal(false);
  protected readonly result = signal<BookingResponse | null>(null);
  protected readonly submitting = signal(false);
  /** '' | 'network' | 'server' | 'validation' */
  protected readonly submitError = signal<'' | 'network' | 'server' | 'validation'>('');

  protected readonly itemSlug = linkedSignal(() => this.slug() ?? '');
  protected readonly isPrivate = linkedSignal(() => this.formula() === 'private');
  protected readonly dateValue = linkedSignal(() => this.date() ?? '');
  protected readonly travellers = linkedSignal(() => Math.min(12, Math.max(1, Number(this.guests()) || 2)));
  protected readonly slotValue = linkedSignal(() => {
    const item = this.items().find((i) => i.slug === this.itemSlug());
    const wanted = this.slot();
    return wanted && item?.slots.includes(wanted) ? wanted : (item?.slots[0] ?? '');
  });

  protected readonly details = signal<Details>({ first: '', last: '', email: '', phone: '', hotel: '', notes: '' });
  protected readonly accepted = signal(false);
  protected readonly tried = signal<{ 1: boolean; 2: boolean; 3: boolean }>({ 1: false, 2: false, 3: false });

  protected readonly item = computed(() => this.items().find((i) => i.slug === this.itemSlug()));
  protected readonly hasPrivate = computed(() => this.item()?.privatePrice !== undefined);
  protected readonly usePrivate = computed(() => this.isPrivate() && this.hasPrivate());

  /** Date formatée selon la langue active */
  protected readonly formattedDate = computed(() => {
    const raw = this.dateValue();
    if (!raw) return '';
    const parsed = new Date(`${raw}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return raw;
    return new Intl.DateTimeFormat(this.i18n.lang() === 'fr' ? 'fr-FR' : 'en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  });

  /** Prix unitaire affiché et total estimé */
  protected readonly unitPrice = computed(() => (this.usePrivate() ? this.item()?.privatePrice : this.item()?.price));
  protected readonly total = computed(() => {
    const p = this.unitPrice();
    if (p === undefined) return undefined;
    return this.usePrivate() ? p : p * this.travellers();
  });

  protected readonly errors1 = computed(() => ({
    activity: !this.item(),
    date: !this.dateValue() || this.dateValue() < this.today,
  }));
  protected readonly errors2 = computed(() => {
    const d = this.details();
    return {
      first: !d.first.trim(),
      last: !d.last.trim(),
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()),
      phone: !/^[0-9+().\s-]{6,30}$/.test(d.phone.trim()),
      hotel: !d.hotel.trim(),
    };
  });

  protected pickItem(slug: string): void {
    this.itemSlug.set(slug);
    this.isPrivate.set(false);
    this.choosing.set(false);
  }

  protected changeItem(): void {
    this.filter.set('all');
    this.query.set('');
    this.choosing.set(true);
    setTimeout(() => document.getElementById('bk-card-' + this.itemSlug())?.scrollIntoView({ block: 'nearest' }));
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected setDate(event: Event): void {
    this.dateValue.set((event.target as HTMLInputElement).value);
  }

  protected setTravellers(delta: number): void {
    this.travellers.update((n) => Math.min(12, Math.max(1, n + delta)));
  }

  protected setField(key: keyof Details, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.details.update((d) => ({ ...d, [key]: value }));
  }

  private scrollToWorkspace(): void {
    const el = document.getElementById('bk-workspace');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected goToStep(target: 1 | 2 | 3): void {
    const current = this.step();
    if (target === current) return;
    if (target < current) {
      this.step.set(target);
      this.scrollToWorkspace();
      return;
    }
    this.tried.update((t) => ({ ...t, 1: true }));
    const e1 = this.errors1();
    if (e1.activity || e1.date) {
      this.step.set(1);
      return;
    }
    if (target === 2) {
      this.step.set(2);
      this.scrollToWorkspace();
      return;
    }
    this.tried.update((t) => ({ ...t, 2: true }));
    if (Object.values(this.errors2()).some(Boolean)) {
      this.step.set(2);
      return;
    }
    this.step.set(3);
    this.scrollToWorkspace();
  }

  protected next(): void {
    const from = this.step();
    this.tried.update((t) => ({ ...t, [from]: true }));
    if (from === 1) {
      const e = this.errors1();
      if (e.activity || e.date) return;
      this.step.set(2);
    } else if (from === 2) {
      if (Object.values(this.errors2()).some(Boolean)) return;
      this.step.set(3);
    }
    this.scrollToWorkspace();
  }

  protected back(): void {
    this.step.update((s) => (s > 1 ? ((s - 1) as 1 | 2) : s));
    this.scrollToWorkspace();
  }

  protected confirm(): void {
    this.tried.update((t) => ({ ...t, 3: true }));
    const it = this.item();
    if (!this.accepted() || !it || this.submitting()) return;

    const d = this.details();
    const payload: BookingPayload = {
      activity: it.slug,
      formula: this.usePrivate() ? 'private' : 'shared',
      travel_date: this.dateValue(),
      slot: this.slotValue() || null,
      travellers: this.travellers(),
      first_name: d.first.trim(),
      last_name: d.last.trim(),
      email: d.email.trim(),
      phone: d.phone.trim(),
      hotel: d.hotel.trim(),
      notes: d.notes.trim() || null,
      locale: this.i18n.lang(),
      accept_terms: this.accepted(),
    };

    this.submitting.set(true);
    this.submitError.set('');

    this.api.createBooking(payload).subscribe({
      next: (booking) => {
        this.reference.set(booking.reference);
        this.result.set(booking);
        this.submitting.set(false);
        this.done.set(true);
        this.scrollToWorkspace();
      },
      error: (error) => {
        const err = toApiError(error);
        this.submitting.set(false);

        if (err.status === 422) {
          this.submitError.set('validation');
          const step1 = ['activity', 'formula', 'travel_date', 'slot', 'travellers'];
          this.step.set(Object.keys(err.fields).some((f) => step1.includes(f)) ? 1 : 2);
          this.scrollToWorkspace();
        } else {
          this.submitError.set(err.network ? 'network' : 'server');
        }
      },
    });
  }

  protected copyReference(): void {
    const ref = this.reference();
    if (!ref || !navigator.clipboard) return;
    void navigator.clipboard.writeText(ref).then(() => {
      this.copiedRef.set(true);
      setTimeout(() => this.copiedRef.set(false), 2000);
    });
  }

  protected restart(): void {
    this.done.set(false);
    this.step.set(1);
    this.accepted.set(false);
    this.copiedRef.set(false);
    this.result.set(null);
    this.reference.set('');
    this.submitError.set('');
    this.tried.set({ 1: false, 2: false, 3: false });
    this.details.set({ first: '', last: '', email: '', phone: '', hotel: '', notes: '' });
    this.scrollToWorkspace();
  }

  protected readonly breakdown = computed(() => {
    const p = this.unitPrice();
    if (p === undefined || this.usePrivate()) return '';
    return this.t('bk.sum.breakdown', { price: this.i18n.price(p), n: this.travellers() });
  });

  protected priceText(p?: number): string {
    return this.i18n.price(p);
  }

  /** E-mail prêt à envoyer avec toutes les informations de la demande */
  protected readonly mailto = computed(() => {
    const t = this.t;
    const it = this.item();
    const d = this.details();
    const ref = this.reference() || 'LH';
    const lines = [
      `${t('bk.mail.subject', { ref })}`,
      '',
      `${t('bk.activity')} : ${it ? this.l(it.name) : ''}`,
      ...(this.hasPrivate() ? [`${t('bk.formula')} : ${t(this.usePrivate() ? 'book.private' : 'book.shared')}`] : []),
      `${t('bk.date')} : ${this.dateValue()}`,
      ...(this.slotValue() ? [`${t('bk.time')} : ${this.slotValue()}`] : []),
      `${t('bk.travellers')} : ${this.travellers()}`,
      `${t('bk.mail.total')} : ${this.priceText(this.total())}`,
      '',
      `${t('bk.mail.contact')} : ${d.first} ${d.last}, ${d.email}, ${d.phone}`,
      `${t('bk.mail.pickup')} : ${d.hotel}`,
      ...(d.notes.trim() ? [`${t('bk.mail.notes')} : ${d.notes.trim()}`] : []),
    ];
    const subject = t('bk.mail.subject', { ref });
    return `mailto:contact@lotusholidays.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
}
