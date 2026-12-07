import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type UiButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type UiButtonSize = 'sm' | 'md';

@Component({
  selector: 'button[uiButton], a[uiButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ui-btn',
    '[class.ui-btn--primary]': 'variant() === "primary"',
    '[class.ui-btn--secondary]': 'variant() === "secondary"',
    '[class.ui-btn--ghost]': 'variant() === "ghost"',
    '[class.ui-btn--danger]': 'variant() === "danger"',
    '[class.ui-btn--sm]': 'size() === "sm"',
    '[class.ui-btn--full]': 'fullWidth()',
    '[class.is-loading]': 'loading()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.disabled]': 'disabled() || loading() ? true : null',
  },
  styles: `
    :host.ui-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 36px;
      padding: 0 14px;
      border-radius: var(--adm-radius-sm);
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
    }

    :host.ui-btn--sm {
      height: 32px;
      padding: 0 12px;
      font-size: 12px;
      gap: 6px;
    }

    :host.ui-btn--full {
      width: 100%;
    }

    :host.ui-btn--primary {
      background-color: var(--adm-accent);
      color: var(--adm-accent-fg);
    }
    :host.ui-btn--primary:hover:not(:disabled) {
      background-color: var(--adm-accent-hover);
    }

    :host.ui-btn--secondary {
      background-color: var(--adm-surface);
      color: var(--adm-text);
      border-color: var(--adm-border);
      box-shadow: var(--adm-shadow-xs);
    }
    :host.ui-btn--secondary:hover:not(:disabled) {
      background-color: var(--adm-surface-hover);
      border-color: var(--adm-border-strong);
    }

    :host.ui-btn--ghost {
      background-color: transparent;
      color: var(--adm-text-muted);
    }
    :host.ui-btn--ghost:hover:not(:disabled) {
      background-color: var(--adm-surface-hover);
      color: var(--adm-text);
    }

    :host.ui-btn--danger {
      background-color: var(--adm-danger);
      color: #ffffff;
    }
    :host.ui-btn--danger:hover:not(:disabled) {
      filter: brightness(0.92);
    }

    :host.ui-btn:disabled,
    :host.ui-btn[disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .ui-btn__spinner {
      width: 14px;
      height: 14px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: ui-spin 0.65s linear infinite;
    }

    @keyframes ui-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
  template: `
    @if (loading()) {
      <span class="ui-btn__spinner" aria-hidden="true"></span>
    }
    <ng-content />
  `,
})
export class UiButton {
  readonly variant = input<UiButtonVariant>('primary');
  readonly size = input<UiButtonSize>('md');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(false);
}
