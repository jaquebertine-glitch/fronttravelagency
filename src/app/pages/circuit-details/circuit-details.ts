import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Booking } from '../../components/booking/booking';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { CatalogService } from '../../services/catalog.service';
import { I18n } from '../../i18n/i18n.service';

@Component({
  selector: 'app-circuit-details',
  imports: [RouterLink, Booking, MOTION_DIRECTIVES],
  templateUrl: './circuit-details.html',
})
export class CircuitDetails {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;

  private readonly catalog = inject(CatalogService);

  /** Paramètre de route :slug */
  readonly slug = input.required<string>();

  protected readonly circuit = computed(() => this.catalog.circuits().find((c) => c.slug === this.slug()));
  protected readonly others = computed(() => this.catalog.circuits().filter((c) => c.slug !== this.slug()).slice(0, 3));
  protected readonly mainImage = linkedSignal(() => this.circuit()?.gallery[0] ?? '');
  protected readonly subject = computed(() => {
    const c = this.circuit();
    return c ? this.t('book.subjectCircuit', { name: this.l(c.name) }) : '';
  });
  protected readonly priceNote = computed(() => {
    const c = this.circuit();
    return c?.priceNote ? this.l(c.priceNote) : '';
  });
}
