import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, effect, inject, model, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AdminThemeService } from '../../admin-theme.service';
import { UiIcon, UiIconName } from '../icon/ui-icon';

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  icon: UiIconName;
  run: () => void;
}

@Component({
  selector: 'ui-command-palette',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-cmd-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1250;
      background-color: rgba(15, 23, 42, 0.56);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: min(14vh, 112px) 16px 16px;
    }

    .ui-cmd {
      width: 100%;
      max-width: 540px;
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      border-radius: var(--adm-radius-lg);
      overflow: hidden;
    }

    .ui-cmd__head {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      border-bottom: 1px solid var(--adm-border);
    }

    .ui-cmd__head-icon {
      color: var(--adm-text-subtle);
      display: inline-flex;
    }

    .ui-cmd__input {
      flex: 1;
      background: transparent;
      border: none;
      font-size: 14px;
      color: var(--adm-text);
      outline: none;
    }

    .ui-cmd__input::placeholder {
      color: var(--adm-text-subtle);
    }

    .ui-cmd__kbd {
      font-size: 11px;
      font-family: var(--adm-font-mono);
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid var(--adm-border);
      background-color: var(--adm-surface-subtle);
      color: var(--adm-text-muted);
    }

    .ui-cmd__list {
      max-height: 340px;
      overflow-y: auto;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .ui-cmd__item {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--adm-radius-sm);
      background: transparent;
      color: var(--adm-text);
      text-align: left;
      transition: background-color 0.12s ease;
    }

    .ui-cmd__item:hover,
    .ui-cmd__item.is-active {
      background-color: var(--adm-surface-hover);
    }

    .ui-cmd__item-left {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      font-weight: 500;
    }

    .ui-cmd__item-icon {
      color: var(--adm-text-muted);
      display: inline-flex;
    }

    .ui-cmd__item-hint {
      font-size: 12px;
      color: var(--adm-text-subtle);
    }

    .ui-cmd__empty {
      padding: 24px 16px;
      text-align: center;
      font-size: 13px;
      color: var(--adm-text-muted);
    }
  `,
  template: `
    @if (open()) {
      <div class="ui-cmd-backdrop" (click)="onBackdrop($event)">
        <div class="ui-cmd" role="dialog" aria-modal="true" aria-label="Recherche rapide">
          <div class="ui-cmd__head">
            <span class="ui-cmd__head-icon" aria-hidden="true">
              <ui-icon name="search" [size]="16" />
            </span>
            <input
              #inputEl
              type="text"
              class="ui-cmd__input"
              placeholder="Aller à une page ou rechercher une réservation, activité…"
              [value]="query()"
              (input)="onInput($event)"
              (keydown)="onKeydown($event)"
              aria-label="Commande ou recherche"
            />
            <kbd class="ui-cmd__kbd">ESC</kbd>
          </div>

          <div class="ui-cmd__list" role="listbox">
            @for (item of filtered(); track item.id; let i = $index) {
              <button
                type="button"
                role="option"
                [attr.aria-selected]="i === activeIndex()"
                class="ui-cmd__item"
                [class.is-active]="i === activeIndex()"
                (mouseenter)="activeIndex.set(i)"
                (click)="execute(item)"
              >
                <span class="ui-cmd__item-left">
                  <span class="ui-cmd__item-icon"><ui-icon [name]="item.icon" [size]="16" /></span>
                  <span>{{ item.label }}</span>
                </span>
                <span class="ui-cmd__item-hint">{{ item.hint }}</span>
              </button>
            } @empty {
              <p class="ui-cmd__empty">Aucune action correspondante.</p>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class UiCommandPalette {
  private readonly router = inject(Router);
  private readonly themeService = inject(AdminThemeService);

  readonly open = model(false);
  protected readonly query = signal('');
  protected readonly activeIndex = signal(0);
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  private readonly staticActions: PaletteAction[] = [
    { id: 'dash', label: 'Tableau de bord', hint: 'Navigation', icon: 'layout-dashboard', run: () => this.go(['/admin/dashboard']) },
    { id: 'book', label: 'Réservations', hint: 'Navigation', icon: 'calendar-check', run: () => this.go(['/admin/bookings']) },
    { id: 'book-new', label: 'Nouvelle réservation', hint: 'Action', icon: 'plus', run: () => this.go(['/admin/bookings/new']) },
    { id: 'book-pending', label: 'Réservations en attente', hint: 'Filtre rapide', icon: 'clock', run: () => this.go(['/admin/bookings'], { status: 'pending' }) },
    { id: 'act', label: 'Activités', hint: 'Navigation', icon: 'map', run: () => this.go(['/admin/activities']) },
    { id: 'act-new', label: 'Nouvelle activité', hint: 'Action', icon: 'plus', run: () => this.go(['/admin/activities/new']) },
    { id: 'cat', label: 'Catégories', hint: 'Navigation', icon: 'tag', run: () => this.go(['/admin/categories']) },
    { id: 'msg', label: 'Messages de contact', hint: 'Navigation', icon: 'mail', run: () => this.go(['/admin/messages']) },
    { id: 'sub', label: 'Abonnés newsletter', hint: 'Navigation', icon: 'users', run: () => this.go(['/admin/subscribers']) },
    { id: 'theme', label: 'Basculer le thème clair / sombre', hint: 'Apparence', icon: 'sun', run: () => this.themeService.toggleTheme() },
    { id: 'site', label: 'Voir le site public', hint: 'Externe', icon: 'external-link', run: () => this.go(['/']) },
  ];

  protected readonly filtered = computed<PaletteAction[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.staticActions;

    const matched = this.staticActions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q),
    );
    const dynamic: PaletteAction[] = [
      {
        id: 'search-bookings',
        label: `Rechercher « ${this.query().trim()} » dans les réservations`,
        hint: 'Réservations',
        icon: 'search',
        run: () => this.go(['/admin/bookings'], { search: this.query().trim() }),
      },
      {
        id: 'search-activities',
        label: `Rechercher « ${this.query().trim()} » dans les activités`,
        hint: 'Activités',
        icon: 'search',
        run: () => this.go(['/admin/activities'], { search: this.query().trim() }),
      },
      {
        id: 'search-messages',
        label: `Rechercher « ${this.query().trim()} » dans les messages`,
        hint: 'Messages',
        icon: 'search',
        run: () => this.go(['/admin/messages'], { search: this.query().trim() }),
      },
    ];
    return [...matched, ...dynamic];
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.query.set('');
        this.activeIndex.set(0);
        queueMicrotask(() => this.inputEl()?.nativeElement.focus());
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKey(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.open.update((v) => !v);
    } else if (event.key === 'Escape' && this.open()) {
      this.open.set(false);
    }
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const list = this.filtered();
    if (!list.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => (i + 1) % list.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => (i - 1 + list.length) % list.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.execute(list[this.activeIndex()]);
    }
  }

  protected execute(action: PaletteAction): void {
    this.open.set(false);
    action.run();
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.open.set(false);
  }

  private go(commands: string[], queryParams?: Record<string, string>): void {
    void this.router.navigate(commands, { queryParams });
  }
}
