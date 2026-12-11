import { Component, HostListener, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../i18n/i18n.service';
import { CookieConsentService } from '../../services/cookie-consent.service';

@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink],
  templateUrl: './cookie-banner.html',
})
export class CookieBanner {
  private readonly i18n = inject(I18n);
  protected readonly consent = inject(CookieConsentService);
  protected readonly t = this.i18n.t;

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (!this.consent.visible()) return;
    if (this.consent.customizing()) {
      this.consent.toggleCustomizing();
    } else {
      this.consent.acceptEssential();
    }
  }
}
