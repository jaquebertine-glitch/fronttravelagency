import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../services/api.service';
import { AdminAuth } from '../admin-auth.service';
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

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly emailError = signal('');
  protected readonly passwordError = signal('');

  constructor() {
    if (this.auth.isLoggedIn()) void this.router.navigate(['/admin']);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.emailError.set('');
    this.passwordError.set('');
    this.error.set('');

    const mail = this.email().trim();
    const pass = this.password();

    if (!mail) this.emailError.set('L’adresse e-mail est requise.');
    if (!pass) this.passwordError.set('Le mot de passe est requis.');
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
            this.error.set('Impossible d’ouvrir le tableau de bord.');
          },
        );
      },
      error: (e) => {
        this.loading.set(false);
        if (e instanceof Error && !('status' in e)) {
          this.error.set(e.message);
          return;
        }
        const err = toApiError(e);
        this.error.set(
          err.network
            ? 'Impossible de joindre le serveur. Vérifiez votre connexion.'
            : err.status === 429
              ? 'Trop de tentatives : réessayez dans une minute.'
              : err.status >= 500
                ? 'Erreur serveur lors de la connexion. Réessayez plus tard.'
                : 'Identifiants incorrects.',
        );
      },
    });
  }
}
