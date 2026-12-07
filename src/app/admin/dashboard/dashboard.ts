import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminApi } from '../admin-api.service';
import { AdminDashboard, BookingStatus, STATUS_LABELS } from '../admin.types';
import { eur } from '../admin.util';
import { UiBadge, UiBadgeTone } from '../shared/ui/badge/ui-badge';
import { UiButton } from '../shared/ui/button/ui-button';
import { UiCard } from '../shared/ui/card/ui-card';
import { UiEmptyState } from '../shared/ui/empty-state/ui-empty-state';
import { UiIcon } from '../shared/ui/icon/ui-icon';
import { UiSkeleton } from '../shared/ui/skeleton/ui-skeleton';

interface BreakdownPoint {
  status: BookingStatus;
  label: string;
  count: number;
  pct: number;
  tone: UiBadgeTone;
  color: string;
  x: number;
  y: number;
}

interface LineChartModel {
  points: BreakdownPoint[];
  linePoints: string;
  areaPath: string;
  baselineY: number;
  yTicks: { value: number; y: number }[];
  total: number;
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
  private readonly router = inject(Router);

  protected readonly data = signal<AdminDashboard | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly hoveredStatus = signal<BookingStatus | null>(null);
  protected readonly labels = STATUS_LABELS;
  protected readonly eur = eur;

  protected readonly bookingChart = computed<LineChartModel>(() => {
    const d = this.data();
    const padLeft = 40;
    const padRight = 40;
    const padTop = 26;
    const padBottom = 34;
    const width = 560;
    const height = 220;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const baselineY = padTop + plotH;

    const rawRows: { status: BookingStatus; label: string; count: number; tone: UiBadgeTone; color: string }[] = d
      ? [
          { status: 'pending', label: 'En attente', count: d.bookings.pending, tone: 'warning', color: 'var(--adm-warning)' },
          { status: 'confirmed', label: 'Confirmées', count: d.bookings.confirmed, tone: 'success', color: 'var(--adm-success)' },
          { status: 'completed', label: 'Terminées', count: d.bookings.completed, tone: 'info', color: 'var(--adm-info)' },
          { status: 'cancelled', label: 'Annulées', count: d.bookings.cancelled, tone: 'danger', color: 'var(--adm-danger)' },
        ]
      : [];

    const total = d?.bookings.total ?? 0;
    const denom = Math.max(1, total);
    const maxCount = rawRows.reduce((m, r) => Math.max(m, r.count), 0);
    const rawStep = Math.max(1, Math.ceil(Math.max(maxCount, 4) / 4));
    const step = rawStep <= 1 ? 1 : rawStep <= 2 ? 2 : rawStep <= 5 ? 5 : Math.ceil(rawStep / 5) * 5;
    const yMax = step * 4;

    const points: BreakdownPoint[] = rawRows.map((row, idx) => {
      const x = rawRows.length > 1 ? padLeft + (idx / (rawRows.length - 1)) * plotW : padLeft + plotW / 2;
      const y = baselineY - (row.count / yMax) * plotH;
      return {
        ...row,
        pct: total > 0 ? Math.round((row.count / denom) * 100) : 0,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      };
    });

    const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
    const areaPath =
      points.length > 0
        ? `M ${points[0].x},${baselineY} ${points.map((p) => `L ${p.x},${p.y}`).join(' ')} L ${points[points.length - 1].x},${baselineY} Z`
        : '';

    const yTicks = [0, 1, 2, 3, 4].map((k) => ({
      value: k * step,
      y: Math.round((baselineY - (k / 4) * plotH) * 10) / 10,
    }));

    return { points, linePoints, areaPath, baselineY, yTicks, total };
  });

  protected readonly activePoint = computed<BreakdownPoint | null>(() => {
    const status = this.hoveredStatus();
    if (!status) return null;
    return this.bookingChart().points.find((p) => p.status === status) ?? null;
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

  protected goToStatus(status: BookingStatus): void {
    void this.router.navigate(['/admin/bookings'], { queryParams: { status } });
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
