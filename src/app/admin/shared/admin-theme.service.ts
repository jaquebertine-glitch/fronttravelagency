import { Injectable, effect, signal } from '@angular/core';

export type AdminThemeMode = 'light' | 'dark';

const THEME_KEY = 'lh_admin_theme';
const SIDEBAR_KEY = 'lh_admin_sidebar_collapsed';

@Injectable({ providedIn: 'root' })
export class AdminThemeService {
  readonly theme = signal<AdminThemeMode>(readTheme());
  readonly sidebarCollapsed = signal<boolean>(readBool(SIDEBAR_KEY));

  constructor() {
    effect(() => {
      write(THEME_KEY, this.theme());
    });
    effect(() => {
      write(SIDEBAR_KEY, String(this.sidebarCollapsed()));
    });
  }

  toggleTheme(): void {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }
}

function readTheme(): AdminThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    /* stockage indisponible */
  }
  return 'light';
}

function readBool(key: string): boolean {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible */
  }
}
