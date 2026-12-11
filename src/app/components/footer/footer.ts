import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../data/contact.data';
import { CatalogService } from '../../services/catalog.service';
import { CookieConsentService } from '../../services/cookie-consent.service';
import { I18n } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';

interface FooterLink {
  label: string; // clé i18n ou texte déjà traduit selon `raw`
  raw?: boolean;
  path: string;
  fragment?: string;
  query?: Record<string, string>;
}

interface FooterColumn {
  titleKey: string;
  links: FooterLink[];
}

@Component({
  selector: 'app-footer',
  imports: [RouterLink, ...MOTION_DIRECTIVES],
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly catalog = inject(CatalogService);
  private readonly cookieConsent = inject(CookieConsentService);
  protected readonly logoOk = signal(true);
  protected readonly year = new Date().getFullYear();
  protected readonly contact = CONTACT;

  protected openCookieModal(): void {
    this.cookieConsent.open(true);
  }

  protected readonly columns = computed<FooterColumn[]>(() => [
    {
      titleKey: 'footer.excursions',
      links: this.catalog.categories().slice(0, 4).map((c) => ({
        label: c.slug,
        raw: true,
        path: '/excursions',
        query: { cat: c.slug },
      })),
    },
    {
      titleKey: 'footer.company',
      links: [
        { label: 'nav.home', path: '/' },
        { label: 'nav.circuits', path: '/circuits' },
        { label: 'nav.gallery', path: '/gallery' },
        { label: 'footer.contactUs', path: '/contact' },
      ],
    },
    {
      titleKey: 'footer.info',
      links: [
        { label: 'footer.places', path: '/', fragment: 'discover' },
        { label: 'footer.activities', path: '/', fragment: 'place' },
        { label: 'footer.about', path: '/', fragment: 'about' },
      ],
    },
  ]);

  protected readonly socials = [
    { icon: 'ri-facebook-box-fill', label: 'Facebook', href: 'https://facebook.com/' },
    { icon: 'ri-twitter-fill', label: 'Twitter', href: 'https://twitter.com/' },
    { icon: 'ri-instagram-fill', label: 'Instagram', href: 'https://instagram.com/' },
    { icon: 'ri-youtube-fill', label: 'YouTube', href: 'https://youtube.com/' },
  ];

  /** Libellé d'un lien : clé i18n, ou libellé de catégorie */
  protected linkLabel(link: FooterLink): string {
    if (!link.raw) return this.t(link.label);
    const cat = this.catalog.categories().find((c) => c.slug === link.label);
    return cat ? this.i18n.l(cat.label) : link.label;
  }
}
