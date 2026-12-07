import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ActivityDto,
  BookingPayload,
  BookingResponse,
  CategoryDto,
  ContactPayload,
  ContactSettings,
  Paginated,
} from './api.types';

/** Erreur lisible issue d'une réponse de l'API (validation 422, réseau, serveur). */
export interface ApiError {
  /** 0 = serveur injoignable */
  status: number;
  /** Erreurs de validation par champ (Laravel) */
  fields: Record<string, string[]>;
  network: boolean;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    return {
      status: error.status,
      fields: error.status === 422 ? (error.error?.errors ?? {}) : {},
      network: error.status === 0,
    };
  }
  return { status: 0, fields: {}, network: true };
}

/** Accès à l'API Laravel (backend). Les textes sont demandés dans les deux langues (?lang=all). */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  categories(): Observable<CategoryDto[]> {
    return this.http
      .get<{ data: CategoryDto[] }>(`${this.base}/categories`, { params: new HttpParams().set('lang', 'all') })
      .pipe(map((r) => r.data));
  }

  activities(): Observable<ActivityDto[]> {
    const params = new HttpParams().set('lang', 'all').set('per_page', 100);
    return this.http.get<Paginated<ActivityDto>>(`${this.base}/activities`, { params }).pipe(map((r) => r.data));
  }

  contactSettings(): Observable<ContactSettings> {
    return this.http.get<{ data: ContactSettings }>(`${this.base}/settings/contact`).pipe(map((r) => r.data));
  }

  createBooking(payload: BookingPayload): Observable<BookingResponse> {
    return this.http.post<{ data: BookingResponse }>(`${this.base}/bookings`, payload).pipe(map((r) => r.data));
  }

  sendContact(payload: ContactPayload): Observable<void> {
    return this.http.post(`${this.base}/contact`, payload).pipe(map(() => undefined));
  }

  subscribe(email: string, locale: string, website = ''): Observable<void> {
    return this.http.post(`${this.base}/newsletter`, { email, locale, website }).pipe(map(() => undefined));
  }
}
