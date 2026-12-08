import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AdminI18n } from '../../../admin-i18n';
import { UiIcon, UiIconName } from '../icon/ui-icon';
import { ToastService, ToastTone } from './toast.service';

@Component({
  selector: 'ui-toast-container',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-toasts {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 1200;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: min(380px, calc(100vw - 32px));
      pointer-events: none;
    }

    .ui-toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 14px;
      border-radius: var(--adm-radius-md);
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border-strong);
      color: var(--adm-text);
      font-size: 13px;
      line-height: 1.4;
      animation: ui-toast-in 0.16s ease-out;
    }

    @keyframes ui-toast-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .ui-toast__icon {
      margin-top: 1px;
      display: inline-flex;
      flex-shrink: 0;
    }

    .ui-toast--success .ui-toast__icon {
      color: var(--adm-success);
    }
    .ui-toast--error .ui-toast__icon {
      color: var(--adm-danger);
    }
    .ui-toast--warning .ui-toast__icon {
      color: var(--adm-warning);
    }
    .ui-toast--info .ui-toast__icon {
      color: var(--adm-info);
    }

    .ui-toast__msg {
      flex: 1;
      min-width: 0;
    }

    .ui-toast__close {
      background: transparent;
      color: var(--adm-text-subtle);
      padding: 2px;
      border-radius: 0;
      display: inline-flex;
      margin: -2px -4px -2px 0;
    }

    .ui-toast__close:hover {
      color: var(--adm-text);
      background-color: var(--adm-surface-hover);
    }
  `,
  template: `
    <div class="ui-toasts" aria-live="polite" aria-atomic="false">
      @for (item of toast.items(); track item.id) {
        <div class="ui-toast" [class]="'ui-toast ui-toast--' + item.tone" role="status">
          <span class="ui-toast__icon" aria-hidden="true">
            <ui-icon [name]="iconFor(item.tone)" [size]="16" />
          </span>
          <span class="ui-toast__msg">{{ item.message }}</span>
          <button
            type="button"
            class="ui-toast__close"
            [attr.aria-label]="adm.t('adm.toast.close')"
            (click)="toast.dismiss(item.id)"
          >
            <ui-icon name="x" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
})
export class UiToastContainer {
  protected readonly toast = inject(ToastService);
  protected readonly adm = inject(AdminI18n);

  protected iconFor(tone: ToastTone): UiIconName {
    switch (tone) {
      case 'success':
        return 'check-circle-2';
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert-triangle';
      case 'info':
        return 'info';
    }
  }
}
