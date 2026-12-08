import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { I18n } from '../i18n/i18n.service';
import { AdminI18n } from './admin-i18n';

const TOKEN_KEY = 'lh_admin_token';
const USER_KEY = 'lh_admin_user';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}

interface LoginResponsePayload {
  token?: string;
  access_token?: string;
  user?: AdminUser;
  data?: {
    token?: string;
    access_token?: string;
    user?: AdminUser;
  };
}

/** Connexion du back-office : jeton Sanctum conservé dans le navigateur. */
@Injectable({ providedIn: 'root' })
export class AdminAuth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly adm = inject(AdminI18n);

  readonly token = signal<string | null>(read(TOKEN_KEY));
  readonly user = signal<AdminUser | null>(readJson(USER_KEY));
  readonly isLoggedIn = computed(() => !!this.token());

  login(email: string, password: string): Observable<{ token: string; user: AdminUser }> {
    return this.http
      .post<LoginResponsePayload>(`${environment.apiUrl}/admin/login`, { email, password })
      .pipe(
        map((res) => {
          const token = res?.token ?? res?.access_token ?? res?.data?.token ?? res?.data?.access_token;
          const user = res?.user ?? res?.data?.user ?? null;
          if (!token) {
            throw new Error(this.adm.t('adm.login.errToken'));
          }
          this.token.set(token);
          this.user.set(user);
          write(TOKEN_KEY, token);
          if (user) write(USER_KEY, JSON.stringify(user));
          else remove(USER_KEY);
          return { token, user: user as AdminUser };
        }),
      );
  }

  logout(redirect = true): void {
    // On prévient le serveur sans attendre sa réponse
    this.http.post(`${environment.apiUrl}/admin/logout`, {}).subscribe({ error: () => undefined });
    this.clear(redirect);
  }

  /** Efface la session locale (et renvoie vers la page de connexion si besoin). */
  clear(redirect: boolean): void {
    this.token.set(null);
    this.user.set(null);
    remove(TOKEN_KEY);
    remove(USER_KEY);
    if (redirect) void this.router.navigate(['/admin/login']);
  }
}

/** Ajoute le jeton aux appels /admin et déconnecte si le serveur répond 401. */
export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${environment.apiUrl}/admin`)) return next(req);

  const auth = inject(AdminAuth);
  const i18n = inject(I18n);
  const token = auth.token();
  const request = req.clone({
    params: req.params.has('lang') ? req.params : req.params.set('lang', i18n.lang()),
    setHeaders: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });

  return next(request).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.endsWith('/admin/login')) {
        auth.clear(true);
      }
      return throwError(() => error);
    }),
  );
};

export const adminGuard: CanActivateFn = () => {
  return inject(AdminAuth).isLoggedIn() ? true : inject(Router).createUrlTree(['/admin/login']);
};

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function readJson<T>(key: string): T | null {
  const raw = read(key);
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible */
  }
}
function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignoré */
  }
}
