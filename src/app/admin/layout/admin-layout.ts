import { ChangeDetectionStrategy, Component, HostListener, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminApi } from '../admin-api.service';
import { AdminAuth } from '../admin-auth.service';
import { AdminI18n } from '../admin-i18n';
import { AdminThemeService } from '../shared/admin-theme.service';
import { BreadcrumbItem, UiBreadcrumb } from '../shared/ui/breadcrumb/ui-breadcrumb';
import { UiCommandPalette } from '../shared/ui/command-palette/ui-command-palette';
import { UiIcon, UiIconName } from '../shared/ui/icon/ui-icon';
import { UiConfirmModal } from '../shared/ui/modal/ui-confirm-modal';
import { UiToastContainer } from '../shared/ui/toast/ui-toast-container';

interface NavItem {
  path: string;
  labelKey: string;
  icon: UiIconName;
}

interface RouteBreadcrumbData {
  breadcrumbKey?: string;
  parent?: { labelKey: string; link: string };
}

@Component({
  selector: 'app-admin-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    UiIcon,
    UiBreadcrumb,
    UiToastContainer,
    UiConfirmModal,
    UiCommandPalette,
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayout {
  protected readonly auth = inject(AdminAuth);
  protected readonly theme = inject(AdminThemeService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly logoOk = signal(true);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly commandOpen = signal(false);
  protected readonly notifOpen = signal(false);
  protected readonly profileOpen = signal(false);

  protected readonly pendingBookings = signal<number | null>(null);
  protected readonly unreadMessages = signal<number | null>(null);
  protected readonly notifCount = computed(() => (this.pendingBookings() ?? 0) + (this.unreadMessages() ?? 0));

  private readonly routeData = signal<RouteBreadcrumbData>({});

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    this.adm.lang();
    const data = this.routeData();
    const items: BreadcrumbItem[] = [{ label: this.t('adm.common.admin'), link: '/admin/dashboard' }];
    if (data.parent) {
      items.push({ label: this.t(data.parent.labelKey), link: data.parent.link });
    }
    if (data.breadcrumbKey) {
      items.push({ label: this.t(data.breadcrumbKey) });
    }
    return items;
  });

  protected readonly userInitials = computed(() => {
    const u = this.auth.user();
    if (!u) return 'AD';
    const source = (u.name || u.email).trim();
    const parts = source.split(/[\s@._-]+/).filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'AD';
  });

  protected readonly nav: NavItem[] = [
    { path: 'dashboard', labelKey: 'adm.nav.dashboard', icon: 'layout-dashboard' },
    { path: 'bookings', labelKey: 'adm.nav.bookings', icon: 'calendar-check' },
    { path: 'activities', labelKey: 'adm.nav.activities', icon: 'map' },
    { path: 'categories', labelKey: 'adm.nav.categories', icon: 'tag' },
    { path: 'messages', labelKey: 'adm.nav.messages', icon: 'mail' },
    { path: 'subscribers', labelKey: 'adm.nav.subscribers', icon: 'users' },
  ];

  constructor() {
    this.syncRouteData();
    this.loadAlerts();

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.mobileMenuOpen.set(false);
        this.notifOpen.set(false);
        this.profileOpen.set(false);
        this.syncRouteData();
      });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.mobileMenuOpen.set(false);
    this.notifOpen.set(false);
    this.profileOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.adm-popover-wrap')) {
      this.notifOpen.set(false);
      this.profileOpen.set(false);
    }
  }

  protected toggleNotif(): void {
    const next = !this.notifOpen();
    this.notifOpen.set(next);
    this.profileOpen.set(false);
    if (next) this.loadAlerts();
  }

  protected toggleProfile(): void {
    this.profileOpen.update((v) => !v);
    this.notifOpen.set(false);
  }

  protected badgeFor(path: string): number {
    if (path === 'bookings') return this.pendingBookings() ?? 0;
    if (path === 'messages') return this.unreadMessages() ?? 0;
    return 0;
  }

  protected pendingSummary(): string {
    const n = this.pendingBookings() ?? 0;
    return this.t(n > 1 ? 'adm.nav.pendingBookingMany' : 'adm.nav.pendingBookingOne', { n });
  }

  protected unreadSummary(): string {
    const n = this.unreadMessages() ?? 0;
    return this.t(n > 1 ? 'adm.nav.unreadMsgMany' : 'adm.nav.unreadMsgOne', { n });
  }

  protected logout(): void {
    this.auth.logout();
  }

  private loadAlerts(): void {
    this.api.dashboard().subscribe({
      next: (d) => {
        this.pendingBookings.set(d.bookings.pending);
        this.unreadMessages.set(d.messages_new);
      },
      error: () => {
        /* silencieux : la page active gère l'affichage d'erreur API */
      },
    });
  }

  private syncRouteData(): void {
    let current = this.route.firstChild;
    while (current?.firstChild) {
      current = current.firstChild;
    }
    const data = (current?.snapshot?.data as RouteBreadcrumbData | undefined) ?? {};
    this.routeData.set(data);
  }
}
