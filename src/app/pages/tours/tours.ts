import { Component, afterNextRender, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { inCategory } from '../../data/tours.data';
import { CatalogService } from '../../services/catalog.service';
import { I18n, LText } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';

type TabName = 'circuits' | 'excursions';

@Component({
  selector: 'app-tours',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './tours.html',
})
export class Tours {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;

  /** Fournis par le routeur : data { tab } et paramètre ?cat= */
  readonly tab = input<TabName>('circuits');
  readonly cat = input<string>();

  protected readonly catalog = inject(CatalogService);
  protected readonly categories = this.catalog.categories;
  protected readonly circuits = this.catalog.circuits;

  protected readonly activeTab = linkedSignal<TabName>(() => this.tab());
  protected readonly selected = linkedSignal<string>(() => this.cat() ?? 'all');

  protected readonly filtered = computed(() => {
    const c = this.selected();
    const all = this.catalog.excursions();
    return c === 'all' ? all : all.filter((e) => inCategory(e, c));
  });

  constructor() {
    afterNextRender(() => {
      if (this.tab() === 'excursions') this.scrollTo('excursions');
    });
  }

  protected routeText(route: LText[]): string {
    return route.map((r) => this.i18n.l(r)).join(' → ');
  }

  protected go(tab: TabName): void {
    this.activeTab.set(tab);
    this.scrollTo(tab);
  }

  protected select(slug: string): void {
    this.selected.set(slug);
  }

  private scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
