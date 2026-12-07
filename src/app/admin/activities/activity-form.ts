import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { LText } from '../../i18n/i18n.service';
import { toApiError } from '../../services/api.service';
import { AdminApi } from '../admin-api.service';
import { AdminActivity, AdminCategory } from '../admin.types';
import { errorMessages, slugify } from '../admin.util';
import { AdminBilingual } from '../shared/admin-bilingual';
import { AdminListEditor, EditorField, EditorItem } from '../shared/admin-list-editor';

interface Form {
  type: 'excursion' | 'circuit';
  slug: string;
  name: LText;
  description: LText;
  place: LText;
  tag: LText;
  priceNote: LText;
  duration: string;
  kind: string;
  days: string;
  price: string;
  privatePrice: string;
  slots: string;
  image: string;
  gallery: string;
  isActive: boolean;
  sortOrder: string;
  categories: string[];
  primary: string;
  route: EditorItem[];
  facts: EditorItem[];
  highlights: EditorItem[];
  stops: EditorItem[];
  included: EditorItem[];
  excluded: EditorItem[];
  notes: EditorItem[];
  bring: EditorItem[];
}

const blank = (): LText => ({ fr: '', en: '' });
const wrap = (list: LText[] | null): EditorItem[] => (list ?? []).map((text) => ({ text }));
const unwrap = (items: EditorItem[]): LText[] => items.map((i) => i['text']).filter(filled);
const filled = (t: LText | undefined): t is LText => !!t && (t.fr.trim() !== '' || t.en.trim() !== '');
const num = (v: string): number | null => (v.trim() === '' || Number.isNaN(Number(v)) ? null : Number(v));

function emptyForm(): Form {
  return {
    type: 'excursion', slug: '', name: blank(), description: blank(), place: blank(), tag: blank(), priceNote: blank(),
    duration: 'half', kind: 'mer', days: '', price: '', privatePrice: '', slots: '', image: '', gallery: '',
    isActive: true, sortOrder: '0', categories: [], primary: '',
    route: [], facts: [], highlights: [], stops: [], included: [], excluded: [], notes: [], bring: [],
  };
}

@Component({
  selector: 'app-admin-activity-form',
  imports: [RouterLink, AdminBilingual, AdminListEditor],
  templateUrl: './activity-form.html',
})
export class AdminActivityForm implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);

  /** Paramètre de route :id (absent pour une nouvelle activité) */
  readonly id = input<string>();

  protected readonly form = signal<Form>(emptyForm());
  protected readonly categories = signal<AdminCategory[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly uploading = signal(false);
  protected readonly errors = signal<string[]>([]);
  protected readonly loadFailed = signal(false);
  private slugTouched = false;

  protected readonly editing = computed(() => !!this.id());
  protected readonly isCircuit = computed(() => this.form().type === 'circuit');

  protected readonly factFields: EditorField[] = [
    { key: 'label', label: 'Intitulé' },
    { key: 'value', label: 'Valeur' },
  ];
  protected readonly stopFields: EditorField[] = [
    { key: 'title', label: 'Titre' },
    { key: 'text', label: 'Description', multiline: true },
  ];
  protected readonly textField: EditorField[] = [{ key: 'text', label: 'Texte' }];

  ngOnInit(): void {
    const id = this.id();

    forkJoin({
      categories: this.api.categories(),
      activity: id ? this.api.activity(Number(id)) : of(null),
    }).subscribe({
      next: ({ categories, activity }) => {
        this.categories.set(categories);
        if (activity) {
          this.form.set(toForm(activity));
          this.slugTouched = true;
        }
        this.loading.set(false);
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  protected patch(partial: Partial<Form>): void {
    this.form.update((f) => ({ ...f, ...partial }));
  }

  protected setStr(key: 'slug' | 'duration' | 'kind' | 'days' | 'price' | 'privatePrice' | 'slots' | 'image' | 'gallery' | 'sortOrder' | 'primary', event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;
    if (key === 'slug') this.slugTouched = true;
    this.patch({ [key]: value } as Partial<Form>);
  }

  protected setName(name: LText): void {
    const partial: Partial<Form> = { name };
    if (!this.editing() && !this.slugTouched) partial.slug = slugify(name.fr);
    this.patch(partial);
  }

  protected setType(type: 'excursion' | 'circuit'): void {
    this.patch({ type });
  }

  protected toggleCategory(slug: string): void {
    const current = this.form().categories;
    const next = current.includes(slug) ? current.filter((c) => c !== slug) : [...current, slug];
    const primary = next.includes(this.form().primary) ? this.form().primary : (next[0] ?? '');
    this.patch({ categories: next, primary });
  }

  protected upload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.uploading.set(true);
    this.api.uploadImage(file).subscribe({
      next: (res) => {
        this.patch({ image: res.url });
        this.uploading.set(false);
      },
      error: () => {
        this.errors.set(['Envoi de la photo impossible (jpg, png ou webp, 5 Mo maximum).']);
        this.uploading.set(false);
      },
    });
  }

  protected submit(): void {
    const f = this.form();
    const problems: string[] = [];
    if (!f.slug.trim()) problems.push('L’identifiant (slug) est obligatoire.');
    if (!f.name.fr.trim() || !f.name.en.trim()) problems.push('Le nom est obligatoire en français et en anglais.');
    if (!f.description.fr.trim() || !f.description.en.trim()) problems.push('La description est obligatoire en français et en anglais.');
    if (problems.length) {
      this.errors.set(problems);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.saving.set(true);
    this.errors.set([]);

    const body = this.payload();
    const id = this.id();
    const request = id ? this.api.updateActivity(Number(id), body) : this.api.createActivity(body);

    request.subscribe({
      next: () => void this.router.navigate(['/admin/activities']),
      error: (e) => {
        const err = toApiError(e);
        this.saving.set(false);
        this.errors.set(
          err.status === 422 ? errorMessages(err.fields) : [err.network ? 'Impossible de joindre le serveur.' : 'Enregistrement impossible.'],
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  /** Corps de la requête attendu par l'API (voir ActivityRequest côté Laravel). */
  private payload(): unknown {
    const f = this.form();
    const circuit = f.type === 'circuit';
    const text = (t: LText): LText | null => (filled(t) ? t : null);

    return {
      type: f.type,
      slug: f.slug.trim(),
      name: f.name,
      description: f.description,
      place: circuit ? null : text(f.place),
      tag: circuit ? text(f.tag) : null,
      price_note: text(f.priceNote),
      duration: circuit ? null : f.duration || null,
      kind: circuit ? null : f.kind || null,
      days: circuit ? num(f.days) : null,
      price: num(f.price),
      private_price: circuit ? null : num(f.privatePrice),
      slots: circuit ? [] : f.slots.split(',').map((s) => s.trim()).filter(Boolean),
      image: f.image.trim() || null,
      gallery: f.gallery.split('\n').map((s) => s.trim()).filter(Boolean),
      is_active: f.isActive,
      sort_order: num(f.sortOrder) ?? 0,
      categories: circuit ? [] : f.categories,
      primary_category: circuit ? null : f.primary || f.categories[0] || null,
      route: circuit ? unwrap(f.route) : [],
      facts: f.facts.filter((i) => filled(i['label']) && filled(i['value'])).map((i) => ({ label: i['label'], value: i['value'] })),
      highlights: unwrap(f.highlights),
      stops: f.stops.filter((i) => filled(i['title']) && filled(i['text'])).map((i) => ({ title: i['title'], text: i['text'] })),
      included: unwrap(f.included),
      excluded: unwrap(f.excluded),
      notes: unwrap(f.notes),
      bring: unwrap(f.bring),
    };
  }
}

function toForm(a: AdminActivity): Form {
  return {
    type: a.type,
    slug: a.slug,
    name: a.name,
    description: a.description,
    place: a.place ?? blank(),
    tag: a.tag ?? blank(),
    priceNote: a.price_note ?? blank(),
    duration: a.duration ?? 'half',
    kind: a.kind ?? 'mer',
    days: a.days?.toString() ?? '',
    price: a.price?.toString() ?? '',
    privatePrice: a.private_price?.toString() ?? '',
    slots: (a.slots ?? []).join(', '),
    image: a.image ?? '',
    gallery: (a.gallery ?? []).join('\n'),
    isActive: a.is_active,
    sortOrder: a.sort_order.toString(),
    categories: a.categories,
    primary: a.primary_category ?? '',
    route: wrap(a.route),
    facts: (a.facts ?? []).map((f) => ({ label: f.label, value: f.value })),
    highlights: wrap(a.highlights),
    stops: (a.stops ?? []).map((s) => ({ title: s.title, text: s.text })),
    included: wrap(a.included),
    excluded: wrap(a.excluded),
    notes: wrap(a.notes),
    bring: wrap(a.bring),
  };
}
