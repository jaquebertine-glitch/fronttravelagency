import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { LText } from '../../i18n/i18n.service';
import { toApiError } from '../../services/api.service';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminActivity, AdminCategory } from '../admin.types';
import { errorMessages, slugify } from '../admin.util';
import { AdminBilingual } from '../shared/admin-bilingual';
import { AdminListEditor, EditorField, EditorItem } from '../shared/admin-list-editor';
import { UiBadge } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiFormField } from '../shared/ui/form-field/ui-form-field';
import { UiIcon, UiIconName } from '../shared/ui/icon/ui-icon';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { UiTextarea } from '../shared/ui/textarea/ui-textarea';
import { ToastService } from '../shared/ui/toast/toast.service';

type WizardStepId = 'general' | 'pricing' | 'media' | 'content' | 'publish';
type ContentTabId = 'program' | 'facts' | 'tips';

interface WizardStep {
  id: WizardStepId;
  title: string;
  subtitle: string;
  icon: UiIconName;
}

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
    type: 'excursion',
    slug: '',
    name: blank(),
    description: blank(),
    place: blank(),
    tag: blank(),
    priceNote: blank(),
    duration: 'half',
    kind: 'mer',
    days: '',
    price: '',
    privatePrice: '',
    slots: '',
    image: '',
    gallery: '',
    isActive: true,
    sortOrder: '0',
    categories: [],
    primary: '',
    route: [],
    facts: [],
    highlights: [],
    stops: [],
    included: [],
    excluded: [],
    notes: [],
    bring: [],
  };
}

@Component({
  selector: 'app-admin-activity-form',
  imports: [
    RouterLink,
    AdminBilingual,
    AdminListEditor,
    UiCard,
    UiButton,
    UiIcon,
    UiBadge,
    UiFormField,
    UiSkeleton,
    UiEmptyState,
    UiTextarea,
  ],
  templateUrl: './activity-form.html',
  styleUrl: './activity-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminActivityForm implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  /** Paramètre de route :id (absent pour une nouvelle activité) */
  readonly id = input<string>();

  protected readonly form = signal<Form>(emptyForm());
  protected readonly categories = signal<AdminCategory[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly uploading = signal(false);
  protected readonly dragOver = signal(false);
  protected readonly errors = signal<string[]>([]);
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly loadFailed = signal(false);

  protected readonly currentStepIndex = signal(0);
  protected readonly highestVisited = signal(0);
  protected readonly contentTab = signal<ContentTabId>('program');

  private slugTouched = false;

  protected readonly editing = computed(() => !!this.id());
  protected readonly isCircuit = computed(() => this.form().type === 'circuit');

  protected readonly steps = computed<WizardStep[]>(() => {
    this.adm.lang();
    const circuit = this.isCircuit();
    return [
      {
        id: 'general',
        title: this.t('adm.actf.step1Title'),
        subtitle: this.t('adm.actf.step1Sub'),
        icon: 'file-text',
      },
      {
        id: 'pricing',
        title: circuit ? this.t('adm.actf.step2TitleCir') : this.t('adm.actf.step2TitleExc'),
        subtitle: circuit ? this.t('adm.actf.step2SubCir') : this.t('adm.actf.step2SubExc'),
        icon: 'euro',
      },
      {
        id: 'media',
        title: circuit ? this.t('adm.actf.step3TitleCir') : this.t('adm.actf.step3TitleExc'),
        subtitle: circuit ? this.t('adm.actf.step3SubCir') : this.t('adm.actf.step3SubExc'),
        icon: 'image',
      },
      {
        id: 'content',
        title: this.t('adm.actf.step4Title'),
        subtitle: this.t('adm.actf.step4Sub'),
        icon: 'map',
      },
      {
        id: 'publish',
        title: this.t('adm.actf.step5Title'),
        subtitle: this.t('adm.actf.step5Sub'),
        icon: 'check-circle-2',
      },
    ];
  });

  protected readonly currentStep = computed(() => this.steps()[this.currentStepIndex()] ?? this.steps()[0]);
  protected readonly isFirstStep = computed(() => this.currentStepIndex() === 0);
  protected readonly isLastStep = computed(() => this.currentStepIndex() === this.steps().length - 1);
  protected readonly progressPct = computed(() => Math.round(((this.currentStepIndex() + 1) / this.steps().length) * 100));

  protected readonly programCount = computed(() => {
    const f = this.form();
    return (this.isCircuit() ? f.route.length : 0) + f.highlights.length + f.stops.length;
  });
  protected readonly factsCount = computed(() => {
    const f = this.form();
    return f.facts.length + f.included.length + f.excluded.length;
  });
  protected readonly tipsCount = computed(() => {
    const f = this.form();
    return f.notes.length + (this.isCircuit() ? 0 : f.bring.length);
  });

  protected readonly galleryCount = computed(
    () =>
      this.form()
        .gallery.split('\n')
        .map((s) => s.trim())
        .filter(Boolean).length,
  );

  protected formatPrice(raw: string): string {
    const parsed = num(raw);
    return parsed === null ? this.t('adm.common.onRequest') : this.adm.eur(parsed);
  }

  protected readonly factFields = computed<EditorField[]>(() => {
    this.adm.lang();
    return [
      { key: 'label', label: this.t('adm.actf.fieldLabel') },
      { key: 'value', label: this.t('adm.actf.fieldValue') },
    ];
  });
  protected readonly stopFields = computed<EditorField[]>(() => {
    this.adm.lang();
    return [
      { key: 'title', label: this.t('adm.actf.fieldTitle') },
      { key: 'text', label: this.t('adm.actf.fieldDesc'), multiline: true },
    ];
  });
  protected readonly textField = computed<EditorField[]>(() => {
    this.adm.lang();
    return [{ key: 'text', label: this.t('adm.actf.fieldText') }];
  });

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    const id = this.id();
    this.loading.set(true);
    this.loadFailed.set(false);

    forkJoin({
      categories: this.api.categories(),
      activity: id ? this.api.activity(Number(id)) : of(null),
    }).subscribe({
      next: ({ categories, activity }) => {
        this.categories.set(categories);
        if (activity) {
          this.form.set(toForm(activity));
          this.slugTouched = true;
          this.highestVisited.set(this.steps().length - 1);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  protected goToStep(index: number): void {
    if (index < 0 || index >= this.steps().length || index === this.currentStepIndex()) return;

    if (index > this.currentStepIndex() && !this.editing() && this.currentStepIndex() === 0) {
      if (!this.validateGeneral()) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    this.errors.set([]);
    this.currentStepIndex.set(index);
    if (index > this.highestVisited()) this.highestVisited.set(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected nextStep(): void {
    if (this.currentStepIndex() === 0 && !this.validateGeneral()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.errors.set([]);
    const next = Math.min(this.steps().length - 1, this.currentStepIndex() + 1);
    this.currentStepIndex.set(next);
    if (next > this.highestVisited()) this.highestVisited.set(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected prevStep(): void {
    this.errors.set([]);
    this.currentStepIndex.update((i) => Math.max(0, i - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected stepCompleted(index: number): boolean {
    if (index === 0) {
      const f = this.form();
      return !!f.name.fr.trim() && !!f.name.en.trim() && !!f.slug.trim() && !!f.description.fr.trim() && !!f.description.en.trim();
    }
    return this.highestVisited() > index;
  }

  protected categoryLabel(slug: string): string {
    const cat = this.categories().find((c) => c.slug === slug);
    return cat ? this.adm.l(cat.label) : slug;
  }

  protected patch(partial: Partial<Form>): void {
    this.form.update((f) => ({ ...f, ...partial }));
  }

  protected setStr(
    key:
      | 'slug'
      | 'duration'
      | 'kind'
      | 'days'
      | 'price'
      | 'privatePrice'
      | 'slots'
      | 'image'
      | 'gallery'
      | 'sortOrder'
      | 'primary',
    event: Event,
  ): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;
    if (key === 'slug') {
      this.slugTouched = true;
      this.clearFieldError('slug');
    }
    this.patch({ [key]: value } as Partial<Form>);
  }

  protected setName(name: LText): void {
    const partial: Partial<Form> = { name };
    if (!this.editing() && !this.slugTouched) partial.slug = slugify(name.fr);
    this.clearFieldError('name');
    this.patch(partial);
  }

  protected setDescription(description: LText): void {
    this.clearFieldError('description');
    this.patch({ description });
  }

  protected setType(type: 'excursion' | 'circuit'): void {
    if (this.editing()) return;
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
    if (file) this.uploadFile(file);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.uploadFile(file);
  }

  private uploadFile(file: File): void {
    this.uploading.set(true);
    this.api.uploadImage(file).subscribe({
      next: (res) => {
        this.patch({ image: res.url });
        this.uploading.set(false);
        this.toast.success(this.t('adm.actf.toastPhotoOk'));
      },
      error: () => {
        this.errors.set([this.t('adm.actf.errPhoto')]);
        this.toast.error(this.t('adm.actf.toastPhotoErr'));
        this.uploading.set(false);
      },
    });
  }

  protected submit(): void {
    if (!this.validateGeneral()) {
      this.currentStepIndex.set(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.saving.set(true);
    this.errors.set([]);

    const body = this.payload();
    const id = this.id();
    const request = id ? this.api.updateActivity(Number(id), body) : this.api.createActivity(body);

    request.subscribe({
      next: () => {
        this.toast.success(id ? this.t('adm.actf.toastUpdated') : this.t('adm.actf.toastCreated'));
        void this.router.navigate(['/admin/activities']);
      },
      error: (e) => {
        const err = toApiError(e);
        this.saving.set(false);
        this.errors.set(
          err.status === 422
            ? errorMessages(err.fields)
            : [err.network ? this.t('adm.common.networkError') : this.t('adm.common.saveError')],
        );
        if (err.status === 422) {
          this.jumpToFirstErrorStep(Object.keys(err.fields));
        }
        this.toast.error(this.t('adm.common.saveToastError'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  private validateGeneral(): boolean {
    const f = this.form();
    const problems: string[] = [];
    const perField: Record<string, string> = {};

    if (!f.name.fr.trim() || !f.name.en.trim()) {
      const msg = this.t('adm.actf.valName');
      problems.push(msg);
      perField['name'] = msg;
    }
    if (!f.slug.trim()) {
      const msg = this.t('adm.actf.valSlug');
      problems.push(msg);
      perField['slug'] = msg;
    }
    if (!f.description.fr.trim() || !f.description.en.trim()) {
      const msg = this.t('adm.actf.valDesc');
      problems.push(msg);
      perField['description'] = msg;
    }

    this.fieldErrors.set(perField);
    this.errors.set(problems);
    return problems.length === 0;
  }

  private jumpToFirstErrorStep(keys: string[]): void {
    if (keys.some((k) => k.startsWith('name') || k === 'slug' || k.startsWith('description') || k === 'type')) {
      this.currentStepIndex.set(0);
    } else if (keys.some((k) => k === 'price' || k === 'private_price' || k === 'days' || k === 'slots')) {
      this.currentStepIndex.set(1);
    } else if (keys.some((k) => k === 'image' || k.startsWith('gallery') || k.startsWith('categories'))) {
      this.currentStepIndex.set(2);
    }
  }

  private clearFieldError(key: string): void {
    if (!this.fieldErrors()[key]) return;
    this.fieldErrors.update((e) => {
      const next = { ...e };
      delete next[key];
      return next;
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
