import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingPayload, BookingResponse } from '../services/api.types';
import {
  AdminActivity,
  AdminBooking,
  AdminCategory,
  AdminDashboard,
  AdminMessage,
  AdminSubscriber,
  BookingStatus,
  Page,
} from './admin.types';

type Query = Record<string, string | number | boolean | null | undefined>;

/** Appels à l'API d'administration (/api/v1/admin). Le jeton est ajouté par l'intercepteur. */
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/admin`;

  // ----- Tableau de bord -----
  dashboard(): Observable<AdminDashboard> {
    return this.http.get<{ data: AdminDashboard }>(`${this.base}/dashboard`).pipe(map((r) => r.data));
  }

  // ----- Réservations -----
  bookings(query: Query): Observable<Page<AdminBooking>> {
    return this.http.get<unknown>(`${this.base}/bookings`, { params: params(query) }).pipe(map(toPage<AdminBooking>));
  }

  booking(id: number): Observable<AdminBooking> {
    return this.http.get<{ data: AdminBooking }>(`${this.base}/bookings/${id}`).pipe(
      map((r) => r.data),
      catchError((err) => {
        if (err instanceof HttpErrorResponse && (err.status === 404 || err.status === 405)) {
          return this.bookings({ page: 1 }).pipe(
            map((p) => {
              const found = p.items.find((b) => b.id === id);
              if (!found) throw err;
              return found;
            }),
          );
        }
        return throwError(() => err);
      }),
    );
  }

  createBooking(
    payload: BookingPayload,
    meta?: { status?: BookingStatus; admin_note?: string | null; notify?: boolean },
  ): Observable<{ reference: string; booking?: AdminBooking; statusSyncFailed?: boolean }> {
    return this.http.post<{ data: BookingResponse }>(`${environment.apiUrl}/bookings`, payload).pipe(
      map((r) => r.data),
      switchMap((created) => {
        const needsStatus = (meta?.status && meta.status !== 'pending') || !!meta?.admin_note?.trim();
        if (!needsStatus) {
          return of({ reference: created.reference });
        }
        return this.bookings({ search: created.reference }).pipe(
          switchMap((page) => {
            const match = page.items.find((b) => b.reference === created.reference) ?? page.items[0];
            if (!match) return of({ reference: created.reference, statusSyncFailed: true });
            return this.updateBookingStatus(match.id, {
              status: meta?.status ?? 'pending',
              admin_note: meta?.admin_note?.trim() || null,
              notify: meta?.notify ?? false,
            }).pipe(
              map((booking) => ({ reference: created.reference, booking })),
              catchError(() => of({ reference: created.reference, statusSyncFailed: true })),
            );
          }),
          catchError(() => of({ reference: created.reference, statusSyncFailed: true })),
        );
      }),
    );
  }

  updateBooking(id: number, body: unknown): Observable<AdminBooking> {
    return this.http.patch<{ data: AdminBooking }>(`${this.base}/bookings/${id}`, body).pipe(map((r) => r.data));
  }

  updateBookingStatus(id: number, body: { status: BookingStatus; admin_note?: string | null; notify?: boolean }): Observable<AdminBooking> {
    return this.http.patch<{ data: AdminBooking }>(`${this.base}/bookings/${id}/status`, body).pipe(map((r) => r.data));
  }

  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/bookings/${id}`);
  }

  // ----- Activités -----
  activities(query: Query): Observable<Page<AdminActivity>> {
    return this.http.get<unknown>(`${this.base}/activities`, { params: params(query) }).pipe(map(toPage<AdminActivity>));
  }

  activity(id: number): Observable<AdminActivity> {
    return this.http.get<{ data: AdminActivity }>(`${this.base}/activities/${id}`).pipe(map((r) => r.data));
  }

  createActivity(body: unknown): Observable<AdminActivity> {
    return this.http.post<{ data: AdminActivity }>(`${this.base}/activities`, body).pipe(map((r) => r.data));
  }

  updateActivity(id: number, body: unknown): Observable<AdminActivity> {
    return this.http.patch<{ data: AdminActivity }>(`${this.base}/activities/${id}`, body).pipe(map((r) => r.data));
  }

  deleteActivity(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/activities/${id}`);
  }

  // ----- Catégories -----
  categories(): Observable<AdminCategory[]> {
    return this.http.get<{ data: AdminCategory[] }>(`${this.base}/categories`).pipe(map((r) => r.data));
  }

  createCategory(body: unknown): Observable<AdminCategory> {
    return this.http.post<{ data: AdminCategory }>(`${this.base}/categories`, body).pipe(map((r) => r.data));
  }

  updateCategory(id: number, body: unknown): Observable<AdminCategory> {
    return this.http.put<{ data: AdminCategory }>(`${this.base}/categories/${id}`, body).pipe(map((r) => r.data));
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/categories/${id}`);
  }

  // ----- Messages de contact -----
  messages(query: Query): Observable<Page<AdminMessage>> {
    return this.http.get<unknown>(`${this.base}/contact-messages`, { params: params(query) }).pipe(map(toPage<AdminMessage>));
  }

  updateMessage(id: number, status: AdminMessage['status']): Observable<AdminMessage> {
    return this.http.patch<{ data: AdminMessage }>(`${this.base}/contact-messages/${id}`, { status }).pipe(map((r) => r.data));
  }

  deleteMessage(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/contact-messages/${id}`);
  }

  // ----- Abonnés newsletter -----
  subscribers(query: Query): Observable<Page<AdminSubscriber>> {
    return this.http.get<unknown>(`${this.base}/newsletter-subscribers`, { params: params(query) }).pipe(map(toPage<AdminSubscriber>));
  }

  deleteSubscriber(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/newsletter-subscribers/${id}`);
  }

  exportSubscribers(): Observable<Blob> {
    return this.http.get(`${this.base}/newsletter-subscribers/export`, { responseType: 'blob' });
  }

  // ----- Photos -----
  uploadImage(file: File): Observable<{ url: string }> {
    const form = new FormData();
    form.append('image', file);
    return this.http.post<{ url: string }>(`${this.base}/media`, form);
  }
}

function params(query: Query): HttpParams {
  let p = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== '') p = p.set(key, String(value));
  }
  return p;
}

/** Les listes de l'API arrivent sous deux formes (Resource avec meta, ou pagination brute). */
function toPage<T>(raw: unknown): Page<T> {
  const r = raw as { data: T[]; meta?: { current_page: number; last_page: number; total: number }; current_page?: number; last_page?: number; total?: number };
  const meta = r.meta ?? { current_page: r.current_page ?? 1, last_page: r.last_page ?? 1, total: r.total ?? r.data.length };
  return { items: r.data, page: meta.current_page, lastPage: meta.last_page, total: meta.total };
}
