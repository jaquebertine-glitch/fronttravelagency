import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18n, Lang } from '../../i18n/i18n.service';

interface NavLink {
  key: string;
  path: string;
  fragment?: string;
  exact?: boolean;
}

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header implements OnInit {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected readonly links: NavLink[] = [
    { key: 'nav.home', path: '/', exact: true },
    { key: 'nav.circuits', path: '/circuits' },
    { key: 'nav.excursions', path: '/excursions' },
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

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY >= 80);
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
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
}
