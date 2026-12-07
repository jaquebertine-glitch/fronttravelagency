import { Injectable, signal } from '@angular/core';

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
  readonly current = signal<PendingConfirm | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    const existing = this.current();
    if (existing) existing.resolve(false);

    return new Promise<boolean>((resolve) => {
      this.current.set({
        confirmLabel: 'Confirmer',
        cancelLabel: 'Annuler',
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
