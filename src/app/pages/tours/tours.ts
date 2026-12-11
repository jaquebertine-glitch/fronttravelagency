import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Duration, ExcursionKind, inCategory } from '../../data/tours.data';
import { I18n, LText } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { CatalogService } from '../../services/catalog.service';

type TabName = 'all' | 'circuits' | 'excursions';
type SortMode = 'featured' | 'price-asc' | 'price-desc';
type ViewMode = 'grid' | 'list';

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
  readonly tab = input<'circuits' | 'excursions'>('circuits');
  readonly cat = input<string>();

  protected readonly catalog = inject(CatalogService);
  protected readonly categories = this.catalog.categories;

  protected readonly activeTab = linkedSignal<TabName>(() => (this.cat() ? 'excursions' : 'all'));
  protected readonly selected = linkedSignal<string>(() => this.cat() ?? 'all');
  protected readonly durationFilter = signal<'all' | Duration>('all');
  protected readonly envFilter = signal<'all' | ExcursionKind>('all');
  protected readonly sortBy = signal<SortMode>('featured');
  protected readonly viewMode = signal<ViewMode>('grid');
  protected readonly query = signal('');

  protected readonly heroImage = computed(() =>
    this.activeTab() === 'circuits' || (this.activeTab() === 'all' && this.tab() === 'circuits')
      ? 'assets/images/banner_south_west_peaks_1796757585634.jpg'
      : 'assets/images/banner_catamaran_parallax_1796757584596.jpg',
  );

  protected readonly filteredCircuits = computed(() => {
    const q = this.query().trim().toLowerCase();
    const sort = this.sortBy();
    let list = [...this.catalog.circuits()];
    if (q) {
      list = list.filter((c) => {
        const hay = `${c.name.fr} ${c.name.en} ${c.description.fr} ${c.description.en} ${c.route.map((r) => `${r.fr} ${r.en}`).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (sort === 'price-asc') {
      list.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    } else if (sort === 'price-desc') {
      list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return list;
  });

  protected readonly filteredExcursions = computed(() => {
    const c = this.selected();
    const dur = this.durationFilter();
    const env = this.envFilter();
    const sort = this.sortBy();
    const q = this.query().trim().toLowerCase();
    let list = [...this.catalog.excursions()];
    if (c !== 'all') {
      list = list.filter((e) => inCategory(e, c));
    }
    if (dur !== 'all') {
      list = list.filter((e) => e.duration === dur);
    }
    if (env !== 'all') {
      list = list.filter((e) => e.kind === env);
    }
    if (q) {
      list = list.filter((e) => {
        const hay = `${e.name.fr} ${e.name.en} ${e.place.fr} ${e.place.en} ${e.description.fr} ${e.description.en}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (sort === 'price-asc') {
      list.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    } else if (sort === 'price-desc') {
      list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return list;
  });

  protected readonly showCircuits = computed(
    () => this.activeTab() === 'all' || this.activeTab() === 'circuits',
  );

  protected readonly showExcursions = computed(
    () => this.activeTab() === 'all' || this.activeTab() === 'excursions',
  );

  protected readonly totalVisible = computed(
    () =>
      (this.showCircuits() ? this.filteredCircuits().length : 0) +
      (this.showExcursions() ? this.filteredExcursions().length : 0),
  );

  protected readonly hasActiveFilters = computed(
    () =>
      this.selected() !== 'all' ||
      this.durationFilter() !== 'all' ||
      this.envFilter() !== 'all' ||
      this.sortBy() !== 'featured' ||
      this.query().trim() !== '',
  );

  protected routeText(route: LText[]): string {
    return route.map((r) => this.i18n.l(r)).join(' → ');
  }

  protected go(tab: TabName): void {
    this.activeTab.set(tab);
  }

  protected jumpToTab(tab: TabName): void {
    this.activeTab.set(tab);
    document.getElementById('tours-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected select(slug: string): void {
    this.selected.set(slug);
    if (this.activeTab() === 'circuits') {
      this.activeTab.set('excursions');
    }
  }

  protected setDuration(dur: 'all' | Duration): void {
    this.durationFilter.set(dur);
  }

  protected setEnv(env: 'all' | ExcursionKind): void {
    this.envFilter.set(env);
  }

  protected setSort(mode: SortMode): void {
    this.sortBy.set(mode);
  }

  protected setView(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.query.set('');
  }

  protected resetAllFilters(): void {
    this.selected.set('all');
    this.durationFilter.set('all');
    this.envFilter.set('all');
    this.sortBy.set('featured');
    this.query.set('');
  }
}
