import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { I18n } from '../../i18n/i18n.service';
import { MOTION_DIRECTIVES } from '../../motion/motion.directives';
import { ApiService, toApiError } from '../../services/api.service';
import { SettingsService } from '../../services/settings.service';

interface Form {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  /** Champ piège anti-robot : reste vide pour un humain */
  website: string;
}

@Component({
  selector: 'app-contact',
  imports: [RouterLink, MOTION_DIRECTIVES],
  templateUrl: './contact.html',
})
export class Contact {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly api = inject(ApiService);
  private readonly sanitizer = inject(DomSanitizer);

  /** Coordonnées : celles de l'API (sinon valeurs statiques) */
  protected readonly info = inject(SettingsService).contact;

  /** Carte intégrée (Google Maps, recherche par adresse) */
  protected readonly mapUrl = computed<SafeResourceUrl>(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.google.com/maps?q=${encodeURIComponent(this.info().mapQuery)}&z=16&output=embed`,
    ),
  );

  protected readonly subjects = ['info', 'booking', 'custom', 'other'];
  protected readonly form = signal<Form>({ name: '', email: '', phone: '', subject: 'info', message: '', website: '' });
  protected readonly accepted = signal(false);
  protected readonly tried = signal(false);
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  /** '' | 'network' | 'server' */
  protected readonly sendError = signal<'' | 'network' | 'server'>('');

  protected readonly errors = computed(() => {
    const f = this.form();
    return {
      name: !f.name.trim(),
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()),
      phone: f.phone.trim() !== '' && !/^[0-9+().\s-]{6,30}$/.test(f.phone.trim()),
      message: f.message.trim().length < 10,
      consent: !this.accepted(),
    };
  });

  /** Secours si le serveur est injoignable : e-mail prérempli */
  protected readonly mailto = computed(() => {
    const f = this.form();
    const subject = `${this.t('ct.subj.' + f.subject)} — ${f.name.trim()}`;
    const body = [
      f.message.trim(),
      '',
      `${this.t('ct.name')} : ${f.name.trim()}`,
      `${this.t('ct.mail')} : ${f.email.trim()}`,
      ...(f.phone.trim() ? [`${this.t('ct.phone')} : ${f.phone.trim()}`] : []),
    ].join('\n');
    return `mailto:${this.info().email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  protected setField(key: keyof Form, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    if (Object.values(this.errors()).some(Boolean) || this.sending()) return;

    const f = this.form();
    this.sending.set(true);
    this.sendError.set('');

    this.api
      .sendContact({
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || null,
        subject: f.subject,
        message: f.message.trim(),
        locale: this.i18n.lang(),
        consent: this.accepted(),
        website: f.website,
      })
      .subscribe({
        next: () => {
          this.sending.set(false);
          this.sent.set(true);
        },
        error: (error) => {
          const err = toApiError(error);
          this.sending.set(false);
          this.sendError.set(err.network ? 'network' : 'server');
        },
      });
  }

  protected reset(): void {
    this.form.set({ name: '', email: '', phone: '', subject: 'info', message: '', website: '' });
    this.accepted.set(false);
    this.tried.set(false);
    this.sent.set(false);
    this.sendError.set('');
  }
}
