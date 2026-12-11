import { Component, ElementRef, HostListener, OnDestroy, OnInit, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { animate } from 'motion';
import { AdminAuth } from '../../admin/admin-auth.service';
import { I18n, LText, Lang } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { CatalogService } from '../../services/catalog.service';

interface NavLink {
  key: string;
  path: string;
  fragment?: string;
  exact?: boolean;
}

export interface HeaderSearchResult {
  slug: string;
  kind: 'excursion' | 'circuit';
  name: LText;
  place: LText;
  image: string;
  price?: number;
  meta: string;
  link: string[];
  searchText: string;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, ...MOTION_DIRECTIVES],
  templateUrl: './header.html',
})
export class Header implements OnInit, OnDestroy {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly l = this.i18n.l;
  protected readonly auth = inject(AdminAuth);
  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);

  private readonly navEl = viewChild<ElementRef<HTMLElement>>('navEl');
  private readonly modalInput = viewChild<ElementRef<HTMLInputElement>>('modalSearchInput');

  protected readonly links: NavLink[] = [
    { key: 'nav.home', path: '/', exact: true },
    { key: 'nav.circuits', path: '/circuits' },
    { key: 'nav.excursions', path: '/excursions' },
    { key: 'nav.gallery', path: '/gallery' },
    { key: 'nav.booking', path: '/booking' },
    { key: 'nav.contact', path: '/contact' },
  ];

  protected readonly langs: { code: Lang; label: string; flag: string }[] = [
    { code: 'fr', label: 'Français', flag: 'img/flags/fr.svg' },
    { code: 'en', label: 'English', flag: 'img/flags/gb.svg' },
  ];

  /** Passe à false si public/img/logo.jpg est absent : le nom s'affiche alors en texte */
  protected readonly logoOk = signal(true);
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);
  protected readonly dark = signal(false);

  protected readonly searchQuery = signal('');
  protected readonly searchKind = signal<'all' | 'excursion' | 'circuit'>('all');
  protected readonly searchModalOpen = signal(false);
  protected readonly activeResultIndex = signal(-1);
  protected readonly profileMenuOpen = signal(false);

  protected readonly adminDisplayName = computed(() => {
    const u = this.auth.user();
    if (!u) return this.t('header.adminRole');
    return (u.name || u.email || this.t('header.adminRole')).trim();
  });

  protected readonly adminInitials = computed(() => {
    const u = this.auth.user();
    if (!u) return 'AD';
    const source = (u.name || u.email).trim();
    const parts = source.split(/[\s@._-]+/).filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'AD';
  });

  private readonly allActivities = computed<HeaderSearchResult[]>(() => {
    const circuits = this.catalog.circuits().map((c): HeaderSearchResult => {
      const placeFr = c.route.map((r) => r.fr).join(' → ');
      const placeEn = c.route.map((r) => r.en).join(' → ');
      return {
        slug: c.slug,
        kind: 'circuit',
        name: c.name,
        place: { fr: placeFr, en: placeEn },
        image: c.image,
        price: c.price,
        meta: this.t('circuit.days', { n: c.days }),
        link: ['/circuits', c.slug],
        searchText: normalizeText(`${c.name.fr} ${c.name.en} ${placeFr} ${placeEn} ${c.tag.fr} ${c.tag.en} circuit`),
      };
    });

    const excursions = this.catalog.excursions().map((e): HeaderSearchResult => ({
      slug: e.slug,
      kind: 'excursion',
      name: e.name,
      place: e.place,
      image: e.image,
      price: e.price,
      meta: this.t('dur.' + e.duration),
      link: ['/excursions', e.slug],
      searchText: normalizeText(`${e.name.fr} ${e.name.en} ${e.place.fr} ${e.place.en} ${e.category} ${(e.also ?? []).join(' ')} excursion`),
    }));

    return [...excursions, ...circuits];
  });

  protected readonly searchResults = computed<HeaderSearchResult[]>(() => {
    const q = normalizeText(this.searchQuery());
    const kind = this.searchKind();
    const byKind = kind === 'all'
      ? this.allActivities()
      : this.allActivities().filter((item) => item.kind === kind);

    if (!q) return byKind.slice(0, 6);
    const tokens = q.split(/\s+/).filter(Boolean);
    return byKind
      .filter((item) => tokens.every((tok) => item.searchText.includes(tok)))
      .slice(0, 12);
  });

  constructor() {
    afterNextRender(() => {
      const nav = this.navEl()?.nativeElement;
      if (!nav || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const controls = animate(nav, { opacity: [0, 1], y: [-12, 0] }, { duration: 0.55, ease: [0.22, 1, 0.36, 1] });
      void controls.then(() => {
        nav.style.transform = '';
        nav.style.opacity = '';
      });
    });
  }

  ngOnInit(): void {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('selected-theme');
    } catch {
      /* stockage indisponible */
    }
    if (saved === 'dark') {
      this.dark.set(true);
      document.body.classList.add('dark-theme');
    }
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY >= 80);
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.searchModalOpen()) {
        this.closeSearchModal();
        return;
      }
      if (this.profileMenuOpen()) {
        this.closeProfileMenu();
        return;
      }
      if (this.menuOpen()) {
        this.closeMenu();
        return;
      }
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.searchModalOpen()) this.closeSearchModal();
      else this.openSearchModal();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.profileMenuOpen()) return;
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.lh-header__profile-wrap')) {
      this.profileMenuOpen.set(false);
    }
  }

  protected toggleMenu(): void {
    this.profileMenuOpen.set(false);
    this.menuOpen.update((v) => !v);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected toggleProfileMenu(event: Event): void {
    event.stopPropagation();
    this.menuOpen.set(false);
    this.profileMenuOpen.update((v) => !v);
  }

  protected closeProfileMenu(): void {
    this.profileMenuOpen.set(false);
  }

  protected logoutAdmin(): void {
    this.profileMenuOpen.set(false);
    this.auth.logout(false);
  }

  protected toggleTheme(): void {
    const next = !this.dark();
    this.dark.set(next);
    document.body.classList.toggle('dark-theme', next);
    try {
      localStorage.setItem('selected-theme', next ? 'dark' : 'light');
    } catch {
      /* ignoré */
    }
  }

  protected openSearchModal(): void {
    this.menuOpen.set(false);
    this.profileMenuOpen.set(false);
    this.searchKind.set('all');
    this.searchModalOpen.set(true);
    this.activeResultIndex.set(-1);
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.modalInput()?.nativeElement.focus());
  }

  protected closeSearchModal(): void {
    this.searchModalOpen.set(false);
    this.activeResultIndex.set(-1);
    document.body.style.overflow = '';
  }

  protected setSearchKind(kind: 'all' | 'excursion' | 'circuit'): void {
    this.searchKind.set(kind);
    this.activeResultIndex.set(-1);
    setTimeout(() => this.modalInput()?.nativeElement.focus());
  }

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.activeResultIndex.set(-1);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    this.activeResultIndex.set(-1);
    setTimeout(() => this.modalInput()?.nativeElement.focus());
  }

  protected resetModalSearch(): void {
    this.searchQuery.set('');
    this.searchKind.set('all');
    this.activeResultIndex.set(-1);
    setTimeout(() => this.modalInput()?.nativeElement.focus());
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    const list = this.searchResults();
    if (event.key === 'ArrowDown') {
      if (!list.length) return;
      event.preventDefault();
      this.activeResultIndex.update((i) => (i + 1) % list.length);
    } else if (event.key === 'ArrowUp') {
      if (!list.length) return;
      event.preventDefault();
      this.activeResultIndex.update((i) => (i <= 0 ? list.length - 1 : i - 1));
    } else if (event.key === 'Enter') {
      const idx = this.activeResultIndex();
      const chosen = idx >= 0 ? list[idx] : list[0];
      if (chosen) {
        event.preventDefault();
        this.selectResult(chosen);
      }
    }
  }

  protected selectResult(item: HeaderSearchResult): void {
    this.closeSearchModal();
    this.searchQuery.set('');
    void this.router.navigate(item.link);
  }
}
