import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../services/api.service';
import { AdminAuth } from '../admin-auth.service';
import { AdminI18n } from '../admin-i18n';
import { AdminThemeService } from '../shared/admin-theme.service';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiFormField } from '../shared/ui/form-field/ui-form-field';
import { UiIcon } from '../shared/ui/icon/ui-icon';

@Component({
  selector: 'app-admin-login',
  imports: [RouterLink, UiButton, UiFormField, UiIcon],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLogin {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);
  protected readonly theme = inject(AdminThemeService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  protected readonly logoOk = signal(true);
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly errorKey = signal('');
  protected readonly errorRaw = signal('');
  protected readonly emailErrorKey = signal('');
  protected readonly passwordErrorKey = signal('');

  constructor() {
    if (this.auth.isLoggedIn()) void this.router.navigate(['/admin']);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.emailErrorKey.set('');
    this.passwordErrorKey.set('');
    this.errorKey.set('');
    this.errorRaw.set('');

    const mail = this.email().trim();
    const pass = this.password();

    if (!mail) this.emailErrorKey.set('adm.login.errEmail');
    if (!pass) this.passwordErrorKey.set('adm.login.errPassword');
    if (!mail || !pass) return;

    this.loading.set(true);

    this.auth.login(mail, pass).subscribe({
      next: () => {
        void this.router.navigate(['/admin/dashboard']).then(
          (ok) => {
            if (!ok) this.loading.set(false);
          },
          () => {
            this.loading.set(false);
            this.errorKey.set('adm.login.errDashboard');
          },
        );
      },
      error: (e) => {
        this.loading.set(false);
        if (e instanceof Error && !('status' in e)) {
          this.errorRaw.set(e.message);
          return;
        }
        const err = toApiError(e);
        this.errorKey.set(
          err.network
            ? 'adm.login.errNetwork'
            : err.status === 429
              ? 'adm.login.errRateLimit'
              : err.status >= 500
                ? 'adm.login.errServer'
                : 'adm.login.errCreds',
        );
      },
    });
  }
}
