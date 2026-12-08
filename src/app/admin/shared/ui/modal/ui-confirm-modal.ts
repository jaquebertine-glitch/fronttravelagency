import { ChangeDetectionStrategy, Component, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { UiButton } from '../button/ui-button';
import { UiIcon } from '../icon/ui-icon';
import { ConfirmModalService } from './confirm-modal.service';

@Component({
  selector: 'ui-confirm-modal',
  imports: [UiButton, UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1300;
      background-color: rgba(11, 25, 29, 0.58);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .ui-modal {
      width: 100%;
      max-width: 420px;
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      border-radius: var(--adm-radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ui-modal__head {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }

    .ui-modal__icon {
      width: 36px;
      height: 36px;
      border-radius: var(--adm-radius-sm);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background-color: var(--adm-danger-bg);
      color: var(--adm-danger);
      border: 1px solid var(--adm-danger-border);
    }

    .ui-modal__icon--primary {
      background-color: var(--adm-accent-soft);
      color: var(--adm-accent-text);
      border-color: var(--adm-accent-border);
    }

    .ui-modal__title {
      font-size: 16px;
      font-weight: 600;
      color: var(--adm-text);
      margin-bottom: 4px;
    }

    .ui-modal__desc {
      font-size: 13px;
      color: var(--adm-text-muted);
      line-height: 1.5;
    }

    .ui-modal__actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 4px;
    }
  `,
  template: `
    @if (modal.current(); as state) {
      <div class="ui-modal-backdrop" (click)="onBackdropClick($event)">
        <div
          class="ui-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="ui-confirm-title"
          aria-describedby="ui-confirm-desc"
        >
          <div class="ui-modal__head">
            <div class="ui-modal__icon" [class.ui-modal__icon--primary]="state.tone === 'primary'" aria-hidden="true">
              <ui-icon [name]="state.tone === 'primary' ? 'info' : 'alert-triangle'" [size]="18" />
            </div>
            <div>
              <h2 id="ui-confirm-title" class="ui-modal__title">{{ state.title }}</h2>
              <p id="ui-confirm-desc" class="ui-modal__desc">{{ state.message }}</p>
            </div>
          </div>

          <div class="ui-modal__actions">
            <button #cancelBtn type="button" uiButton variant="secondary" (click)="modal.respond(false)">
              {{ state.cancelLabel }}
            </button>
            <button type="button" uiButton [variant]="state.tone === 'primary' ? 'primary' : 'danger'" (click)="modal.respond(true)">
              {{ state.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class UiConfirmModal {
  protected readonly modal = inject(ConfirmModalService);
  private readonly cancelBtn = viewChild<ElementRef<HTMLButtonElement>>('cancelBtn');

  constructor() {
    effect(() => {
      if (this.modal.current()) {
        queueMicrotask(() => this.cancelBtn()?.nativeElement.focus());
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.modal.current()) this.modal.respond(false);
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.modal.respond(false);
    }
  }
}
