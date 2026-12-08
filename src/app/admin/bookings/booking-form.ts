import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { toApiError } from '../../services/api.service';
import { BookingPayload } from '../../services/api.types';
import { AdminApi } from '../admin-api.service';
import { AdminI18n } from '../admin-i18n';
import { AdminActivity, AdminBooking, BookingStatus, STATUS_LABELS } from '../admin.types';
import { errorMessages } from '../admin.util';
import { UiBadge } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiFormField } from '../shared/ui/form-field/ui-form-field';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';
import { UiTextarea } from '../shared/ui/textarea/ui-textarea';
import { ToastService } from '../shared/ui/toast/toast.service';

interface BookingFormState {
  activitySlug: string;
  formula: 'shared' | 'private';
  travelDate: string;
  slot: string;
  travellers: string;
  locale: 'fr' | 'en';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  hotel: string;
  notes: string;
  status: BookingStatus;
  adminNote: string;
  notify: boolean;
}

function defaultForm(today: string): BookingFormState {
  return {
    activitySlug: '',
    formula: 'shared',
    travelDate: today,
    slot: '',
    travellers: '2',
    locale: 'fr',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    hotel: '',
    notes: '',
    status: 'pending',
    adminNote: '',
    notify: true,
  };
}

function toFormState(b: AdminBooking): BookingFormState {
  return {
    activitySlug: b.activity.slug,
    formula: b.formula,
    travelDate: b.travel_date.slice(0, 10),
    slot: b.slot ?? '',
    travellers: String(b.travellers),
    locale: b.locale === 'en' ? 'en' : 'fr',
    firstName: b.customer.first_name,
    lastName: b.customer.last_name,
    email: b.customer.email,
    phone: b.customer.phone,
    hotel: b.customer.hotel,
    notes: b.notes ?? '',
    status: b.status,
    adminNote: b.admin_note ?? '',
    notify: true,
  };
}

@Component({
  selector: 'app-admin-booking-form',
  imports: [RouterLink, UiCard, UiButton, UiIcon, UiBadge, UiFormField, UiSkeleton, UiEmptyState, UiTextarea],
  templateUrl: './booking-form.html',
  styleUrl: './booking-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminBookingForm implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;
  protected readonly eur = this.adm.eur;

  readonly id = input<string>();

  protected readonly today = new Date().toISOString().slice(0, 10);
  protected readonly statuses = Object.keys(STATUS_LABELS) as BookingStatus[];
  protected readonly adminNotePresets = computed(() => {
    this.adm.lang();
    return [
      this.t('adm.bk.preset1'),
      this.t('adm.bk.preset2'),
      this.t('adm.bk.preset3'),
      this.t('adm.bk.preset4'),
    ];
  });

  protected readonly form = signal<BookingFormState>(defaultForm(this.today));
  protected readonly activities = signal<AdminActivity[]>([]);
  protected readonly original = signal<AdminBooking | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadFailed = signal(false);
  protected readonly saving = signal(false);
  protected readonly errors = signal<string[]>([]);
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly endpointMissing = signal(false);

  protected readonly editing = computed(() => !!this.id());

  protected readonly selectedActivity = computed(
    () => this.activities().find((a) => a.slug === this.form().activitySlug) ?? null,
  );

  protected readonly selectedActivityName = computed(() => {
    const selected = this.selectedActivity();
    if (selected) return this.adm.l(selected.name);
    return this.original()?.activity?.name || '—';
  });

  protected readonly hasPrivate = computed(() => {
    const a = this.selectedActivity();
    return !!a && a.type === 'excursion' && a.private_price !== null;
  });

  protected readonly availableSlots = computed<string[]>(() => {
    const a = this.selectedActivity();
    if (!a || a.type === 'circuit') return [];
    if (a.slots && a.slots.length > 0) return a.slots;
    return a.duration === 'full' ? ['08:30'] : ['09:00', '14:00'];
  });

  protected readonly unitPrice = computed<number | null>(() => {
    const a = this.selectedActivity();
    if (!a) return this.original()?.unit_price ?? null;
    if (this.form().formula === 'private' && a.private_price !== null) return a.private_price;
    return a.price;
  });

  protected readonly estimatedTotal = computed<number | null>(() => {
    const unit = this.unitPrice();
    if (unit === null) return this.original()?.total ?? null;
    if (this.form().formula === 'private') return unit;
    const count = Math.max(1, Number(this.form().travellers) || 1);
    return unit * count;
  });

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    const id = this.id();
    const navBooking = (history.state?.['booking'] as AdminBooking | undefined) ?? null;
    const preloaded = id && navBooking && navBooking.id === Number(id) ? navBooking : null;

    this.loading.set(true);
    this.loadFailed.set(false);
    this.endpointMissing.set(false);

    forkJoin({
      activities: this.api.activities({ per_page: 100 }),
      booking: id ? (preloaded ? of(preloaded) : this.api.booking(Number(id))) : of(null),
    }).subscribe({
      next: ({ activities, booking }) => {
        this.activities.set(activities.items);
        if (booking) {
          this.original.set(booking);
          this.form.set(toFormState(booking));
        } else if (activities.items.length > 0) {
          const first = activities.items.find((a) => a.is_active) ?? activities.items[0];
          this.selectActivity(first.slug);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }

  protected selectActivity(slug: string): void {
    const activity = this.activities().find((a) => a.slug === slug) ?? null;
    const current = this.form();
    const slots =
      !activity || activity.type === 'circuit'
        ? []
        : activity.slots && activity.slots.length > 0
          ? activity.slots
          : activity.duration === 'full'
            ? ['08:30']
            : ['09:00', '14:00'];

    const nextFormula =
      activity && activity.type === 'excursion' && activity.private_price !== null ? current.formula : 'shared';
    const nextSlot = slots.includes(current.slot) ? current.slot : (slots[0] ?? '');

    this.clearError('activitySlug');
    this.form.update((f) => ({
      ...f,
      activitySlug: slug,
      formula: nextFormula,
      slot: nextSlot,
    }));
  }

  protected setFormula(formula: 'shared' | 'private'): void {
    if (formula === 'private' && !this.hasPrivate()) return;
    this.form.update((f) => ({ ...f, formula }));
  }

  protected setStr<K extends keyof BookingFormState>(key: K, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value as BookingFormState[K];
    this.setValue(key, value);
  }

  protected setValue<K extends keyof BookingFormState>(key: K, value: BookingFormState[K]): void {
    this.clearError(String(key));
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  protected toggleNotify(): void {
    this.form.update((f) => ({ ...f, notify: !f.notify }));
  }

  protected submit(): void {
    if (!this.validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.saving.set(true);
    this.errors.set([]);
    this.endpointMissing.set(false);

    if (this.editing()) {
      this.saveEdit();
    } else {
      this.saveCreate();
    }
  }

  protected saveStatusOnly(): void {
    const orig = this.original();
    if (!orig || this.saving()) return;

    this.saving.set(true);
    this.errors.set([]);
    this.endpointMissing.set(false);

    const f = this.form();
    this.api
      .updateBookingStatus(orig.id, {
        status: f.status,
        admin_note: f.adminNote.trim() || null,
        notify: f.notify,
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.toast.success(this.t('adm.bkf.toastStatusUpdated', { ref: updated.reference }));
          void this.router.navigate(['/admin/bookings']);
        },
        error: (e) => {
          this.handleSaveError(e);
        },
      });
  }

  private saveCreate(): void {
    const f = this.form();
    const payload: BookingPayload = {
      activity: f.activitySlug,
      formula: this.hasPrivate() ? f.formula : 'shared',
      travel_date: f.travelDate,
      slot: this.availableSlots().length > 0 ? f.slot.trim() || null : null,
      travellers: Math.max(1, Number(f.travellers) || 1),
      first_name: f.firstName.trim(),
      last_name: f.lastName.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      hotel: f.hotel.trim(),
      notes: f.notes.trim() || null,
      locale: f.locale,
      accept_terms: true,
    };

    this.api
      .createBooking(payload, {
        status: f.status,
        admin_note: f.adminNote.trim() || null,
        notify: f.notify,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          if (res.statusSyncFailed) {
            this.toast.warning(this.t('adm.bkf.toastCreatedWarn', { ref: res.reference }));
          } else {
            this.toast.success(this.t('adm.bkf.toastCreated', { ref: res.reference }));
          }
          void this.router.navigate(['/admin/bookings'], { queryParams: { search: res.reference } });
        },
        error: (e) => {
          this.handleSaveError(e);
        },
      });
  }

  private saveEdit(): void {
    const orig = this.original();
    const f = this.form();
    if (!orig) {
      this.saving.set(false);
      return;
    }

    if (!this.hasDetailsChanged(orig, f)) {
      this.saveStatusOnly();
      return;
    }

    const body = {
      activity: f.activitySlug,
      formula: this.hasPrivate() ? f.formula : 'shared',
      travel_date: f.travelDate,
      slot: this.availableSlots().length > 0 ? f.slot.trim() || null : null,
      travellers: Math.max(1, Number(f.travellers) || 1),
      first_name: f.firstName.trim(),
      last_name: f.lastName.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      hotel: f.hotel.trim(),
      notes: f.notes.trim() || null,
      locale: f.locale,
      status: f.status,
      admin_note: f.adminNote.trim() || null,
      notify: f.notify,
    };

    this.api
      .updateBooking(orig.id, body)
      .pipe(
        switchMap((updated) => {
          const statusMismatch =
            updated.status !== f.status || (updated.admin_note ?? '') !== f.adminNote.trim();
          if (!statusMismatch) return of(updated);
          return this.api.updateBookingStatus(orig.id, {
            status: f.status,
            admin_note: f.adminNote.trim() || null,
            notify: f.notify,
          });
        }),
      )
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.toast.success(this.t('adm.bkf.toastUpdated', { ref: updated.reference }));
          void this.router.navigate(['/admin/bookings']);
        },
        error: (e) => {
          const err = toApiError(e);
          if (err.status === 404 || err.status === 405) {
            this.saving.set(false);
            this.endpointMissing.set(true);
            this.errors.set([this.t('adm.bkf.errPatchMissing')]);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          this.handleSaveError(e);
        },
      });
  }

  private hasDetailsChanged(orig: AdminBooking, f: BookingFormState): boolean {
    const normalizedOrigDate = orig.travel_date.slice(0, 10);
    return (
      orig.activity.slug !== f.activitySlug ||
      orig.formula !== f.formula ||
      normalizedOrigDate !== f.travelDate ||
      (orig.slot ?? '') !== f.slot.trim() ||
      orig.travellers !== Number(f.travellers) ||
      orig.customer.first_name !== f.firstName.trim() ||
      orig.customer.last_name !== f.lastName.trim() ||
      orig.customer.email !== f.email.trim() ||
      orig.customer.phone !== f.phone.trim() ||
      orig.customer.hotel !== f.hotel.trim() ||
      (orig.notes ?? '') !== f.notes.trim() ||
      orig.locale !== f.locale
    );
  }

  private validate(): boolean {
    const f = this.form();
    const problems: string[] = [];
    const perField: Record<string, string> = {};

    if (!f.activitySlug) {
      const msg = this.t('adm.bkf.valActivity');
      problems.push(msg);
      perField['activitySlug'] = msg;
    }
    if (!f.travelDate) {
      const msg = this.t('adm.bkf.valDateReq');
      problems.push(msg);
      perField['travelDate'] = msg;
    } else if (!this.editing() && f.travelDate < this.today) {
      const msg = this.t('adm.bkf.valDateFuture');
      problems.push(msg);
      perField['travelDate'] = msg;
    }

    const guests = Number(f.travellers);
    if (!Number.isFinite(guests) || guests < 1) {
      const msg = this.t('adm.bkf.valGuests');
      problems.push(msg);
      perField['travellers'] = msg;
    }

    if (!f.firstName.trim()) {
      const msg = this.t('adm.bkf.valFirst');
      problems.push(msg);
      perField['firstName'] = msg;
    }
    if (!f.lastName.trim()) {
      const msg = this.t('adm.bkf.valLast');
      problems.push(msg);
      perField['lastName'] = msg;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
      const msg = this.t('adm.bkf.valEmail');
      problems.push(msg);
      perField['email'] = msg;
    }
    if (!/^[0-9+().\s-]{6,30}$/.test(f.phone.trim())) {
      const msg = this.t('adm.bkf.valPhone');
      problems.push(msg);
      perField['phone'] = msg;
    }
    if (!f.hotel.trim()) {
      const msg = this.t('adm.bkf.valHotel');
      problems.push(msg);
      perField['hotel'] = msg;
    }

    this.fieldErrors.set(perField);
    this.errors.set(problems);
    return problems.length === 0;
  }

  private handleSaveError(e: unknown): void {
    const err = toApiError(e);
    this.saving.set(false);
    this.errors.set(
      err.status === 422
        ? errorMessages(err.fields)
        : [err.network ? this.t('adm.common.networkError') : this.t('adm.common.saveError')],
    );
    this.toast.error(this.t('adm.common.saveToastError'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private clearError(key: string): void {
    if (!this.fieldErrors()[key]) return;
    this.fieldErrors.update((e) => {
      const next = { ...e };
      delete next[key];
      return next;
    });
  }
}
