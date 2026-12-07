import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../../components/booking/booking';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { CatalogService } from '../../services/catalog.service';
import { I18n } from '../../i18n/i18n.service';

@Component({
  selector: 'app-excursion-details',
  imports: [RouterLink, Booking, MOTION_DIRECTIVES],
  templateUrl: './excursion-details.html',
})
export class ExcursionDetails {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;

  private readonly catalog = inject(CatalogService);

  /** Paramètre de route :slug */
  readonly slug = input.required<string>();

  protected readonly excursion = computed(() => this.catalog.excursions().find((e) => e.slug === this.slug()));
  protected readonly categoryLabel = computed(() => {
    const cat = this.catalog.categories().find((c) => c.slug === this.excursion()?.category);
    return cat ? this.l(cat.label) : this.t('det.excursion');
  });
  /** Autres excursions : d'abord celles de la même catégorie */
  protected readonly others = computed(() => {
    const e = this.excursion();
    const rest = this.catalog.excursions().filter((o) => o.slug !== this.slug());
    return [...rest.filter((o) => o.category === e?.category), ...rest.filter((o) => o.category !== e?.category)].slice(0, 3);
  });
  protected readonly subject = computed(() => {
    const e = this.excursion();
    return e ? this.t('book.subjectExcursion', { name: this.l(e.name) }) : '';
  });
  protected readonly priceNote = computed(() => {
    const e = this.excursion();
    return e?.priceNote ? this.l(e.priceNote) : '';
  });

  /** Horaires : ceux de l'excursion, sinon valeurs d'exemple selon la durée */
  protected readonly slots = computed(() => {
    const e = this.excursion();
    return e?.slots ?? (e?.duration === 'full' ? ['08:30'] : ['09:00', '14:00']);
  });
}
