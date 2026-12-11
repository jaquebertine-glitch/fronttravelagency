import { Component, ElementRef, HostListener, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { animate } from 'motion';
import { filter } from 'rxjs';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { CookieBanner } from './components/cookie-banner/cookie-banner';
import { I18n } from './i18n/i18n.service';
import { MOTION_DIRECTIVES } from './motion/motion.directives';

@Component({
  selector: 'app-root',
  imports: [Header, Footer, CookieBanner, RouterOutlet, ...MOTION_DIRECTIVES],
  templateUrl: './app.html',
})
export class App {
  private readonly i18n = inject(I18n);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly mainEl = viewChild<ElementRef<HTMLElement>>('mainEl');
  protected readonly t = this.i18n.t;

  protected readonly showScrollUp = signal(false);
  private readonly path = signal('/');
  private firstNav = true;
  /** Le back-office a sa propre mise en page (sans header ni footer du site) */
  protected readonly isAdmin = computed(() => this.path().startsWith('/admin'));

  constructor() {
    // Si une photo distante ne charge pas, on affiche l'image de remplacement locale
    document.addEventListener(
      'error',
      (e) => {
        const el = e.target;
        if (el instanceof HTMLImageElement && !el.dataset['fallback'] && el.src.startsWith('http')) {
          el.dataset['fallback'] = '1';
          el.src = 'img/fallback.svg';
        }
      },
      true,
    );

    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => {
        const path = e.urlAfterRedirects.split(/[?#]/)[0];
        this.path.set(path);
        // Les pages internes passent sous le header : pas de marge sur le body
        document.body.classList.toggle('page-inner', path !== '/');

        const main = this.mainEl()?.nativeElement;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!this.firstNav && main && !path.startsWith('/admin') && !reduceMotion) {
          const controls = animate(
            main,
            { opacity: [0.55, 1], y: [10, 0] },
            { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
          );
          void controls.then(() => {
            main.style.transform = '';
            main.style.opacity = '';
          });
        }
        this.firstNav = false;
      });

    // Titre de l'onglet, balises sociales et URL canonique selon la page et la langue
    effect(() => {
      const p = this.path();
      const isAdm = p.startsWith('/admin');
      this.meta.updateTag({ name: 'robots', content: isAdm ? 'noindex, nofollow' : 'index, follow' });

      const canonicalUrl = `${window.location.origin}${p === '/' ? '/' : p}`;
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
      this.meta.updateTag({ property: 'og:url', content: canonicalUrl });

      if (isAdm) {
        const admTitle = 'Administration | Lotus Holidays';
        this.title.setTitle(admTitle);
        this.meta.updateTag({ property: 'og:title', content: admTitle });
        this.meta.updateTag({ name: 'twitter:title', content: admTitle });
        return;
      }
      const key =
        p === '/'
          ? 'title.home'
          : p.startsWith('/circuits/')
            ? 'title.circuit'
            : p.startsWith('/gallery')
              ? 'title.gallery'
              : p.startsWith('/contact')
                ? 'title.contact'
                : p.startsWith('/booking')
                  ? 'title.booking'
                  : p.startsWith('/excursions/')
                    ? 'title.excursion'
                    : 'title.tours';
      const pageTitle = this.t(key);
      this.title.setTitle(pageTitle);
      this.meta.updateTag({ property: 'og:title', content: pageTitle });
      this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.showScrollUp.set(window.scrollY >= 460);
  }

  protected scrollUp(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
