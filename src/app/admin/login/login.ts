import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminAuth } from '../admin-auth.service';
import { toApiError } from '../../services/api.service';

@Component({
  selector: 'app-admin-login',
  imports: [RouterLink],
  templateUrl: './login.html',
})
export class AdminLogin {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);

  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    if (this.auth.isLoggedIn()) void this.router.navigate(['/admin']);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.email().trim() || !this.password()) {
      this.error.set('Entrez votre e-mail et votre mot de passe.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.email().trim(), this.password()).subscribe({
      next: () => void this.router.navigate(['/admin']),
      error: (e) => {
        const err = toApiError(e);
        this.loading.set(false);
        this.error.set(
          err.network
            ? 'Impossible de joindre le serveur.'
            : err.status === 429
              ? 'Trop de tentatives : réessayez dans une minute.'
              : 'Identifiants incorrects.',
        );
      },
    });
  }
}
