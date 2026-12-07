import { Injectable, inject, signal } from '@angular/core';
import { CONTACT } from '../data/contact.data';
import { ApiService } from './api.service';

/** Coordonnées de l'entreprise : celles de l'API, sinon celles du fichier statique. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly api = inject(ApiService);

  readonly contact = signal({
    addressLines: [...CONTACT.addressLines],
    mapQuery: CONTACT.mapQuery,
    mapLink: CONTACT.mapLink,
    phoneDisplay: CONTACT.phoneDisplay,
    phoneHref: CONTACT.phoneHref,
    email: CONTACT.email,
  });

  constructor() {
    this.api.contactSettings().subscribe({
      next: (s) =>
        this.contact.set({
          addressLines: s.address_lines,
          mapQuery: s.map_query,
          mapLink: s.map_link,
          phoneDisplay: s.phone_display,
          phoneHref: s.phone_href,
          email: s.email,
        }),
      error: () => undefined, // on garde les valeurs statiques
    });
  }
}
