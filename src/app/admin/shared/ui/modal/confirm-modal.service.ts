import { Injectable, inject, signal } from '@angular/core';
import { AdminI18n } from '../../../admin-i18n';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
}

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmModalService {
  private readonly adm = inject(AdminI18n);
  readonly current = signal<PendingConfirm | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    const existing = this.current();
    if (existing) existing.resolve(false);

    return new Promise<boolean>((resolve) => {
      this.current.set({
        confirmLabel: this.adm.t('adm.common.confirm'),
        cancelLabel: this.adm.t('adm.common.cancel'),
        tone: 'danger',
        ...options,
        resolve,
      });
    });
  }

  respond(confirmed: boolean): void {
    const pending = this.current();
    if (!pending) return;
    this.current.set(null);
    pending.resolve(confirmed);
  }
}
