import { Component, inject, signal } from '@angular/core';
import { I18n } from '../../i18n/i18n.service';

const CONSENT_KEY = 'lh_cookie_consent';
type ConsentChoice = 'accepted' | 'essential';

function readConsent(): ConsentChoice | null {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    return val === 'accepted' || val === 'essential' ? val : null;
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-cookie-banner',
  templateUrl: './cookie-banner.html',
})
export class CookieBanner {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  protected readonly visible = signal(readConsent() === null);

  protected choose(choice: ConsentChoice): void {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      /* stockage indisponible */
    }
    this.visible.set(false);
  }
}
