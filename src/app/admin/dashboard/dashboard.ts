import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { AdminDashboard, BookingStatus, STATUS_LABELS } from '../admin.types';
import { eur } from '../admin.util';
import { UiBadge, UiBadgeTone } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';

interface BreakdownRow {
  status: BookingStatus;
  label: string;
  count: number;
  pct: number;
  tone: UiBadgeTone;
  color: string;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, DatePipe, UiCard, UiBadge, UiButton, UiIcon, UiSkeleton, UiEmptyState],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPage {
  private readonly api = inject(AdminApi);

  protected readonly data = signal<AdminDashboard | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly labels = STATUS_LABELS;
  protected readonly eur = eur;

  protected readonly bookingBreakdown = computed<BreakdownRow[]>(() => {
    const d = this.data();
    if (!d) return [];
    const total = Math.max(1, d.bookings.total);
    return [
      {
        status: 'confirmed',
        label: 'Confirmées',
        count: d.bookings.confirmed,
        pct: Math.round((d.bookings.confirmed / total) * 100),
        tone: 'success',
        color: 'var(--adm-success)',
      },
      {
        status: 'pending',
        label: 'En attente',
        count: d.bookings.pending,
        pct: Math.round((d.bookings.pending / total) * 100),
        tone: 'warning',
        color: 'var(--adm-warning)',
      },
      {
        status: 'completed',
        label: 'Terminées',
        count: d.bookings.completed,
        pct: Math.round((d.bookings.completed / total) * 100),
        tone: 'info',
        color: 'var(--adm-info)',
      },
      {
        status: 'cancelled',
        label: 'Annulées',
        count: d.bookings.cancelled,
        pct: Math.round((d.bookings.cancelled / total) * 100),
        tone: 'danger',
        color: 'var(--adm-danger)',
      },
    ];
  });

  protected readonly catalogStats = computed(() => {
    const d = this.data();
    if (!d) return { active: 0, inactive: 0, total: 0, pct: 0, dashArray: '0 251.2' };
    const total = d.activities.active + d.activities.inactive;
    const pct = total > 0 ? Math.round((d.activities.active / total) * 100) : 0;
    const circumference = 2 * Math.PI * 40;
    const filled = total > 0 ? (d.activities.active / total) * circumference : 0;
    return {
      active: d.activities.active,
      inactive: d.activities.inactive,
      total,
      pct,
      dashArray: `${filled.toFixed(1)} ${circumference.toFixed(1)}`,
    };
  });

  protected readonly pendingShare = computed(() => {
    const d = this.data();
    if (!d || d.bookings.total === 0) return 0;
    return Math.round((d.bookings.pending / d.bookings.total) * 100);
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.api.dashboard().subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  protected toneFor(status: BookingStatus): UiBadgeTone {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'danger';
      case 'completed':
        return 'info';
    }
  }
}
