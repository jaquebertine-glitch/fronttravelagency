import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type UiBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'ui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: inline-flex;
    }

    .ui-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 8px;
      border-radius: var(--adm-radius-sm);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      line-height: 1.3;
      white-space: nowrap;
      border: 1px solid transparent;
    }

    .ui-badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 0;
      background-color: currentColor;
      flex-shrink: 0;
    }

    .ui-badge--neutral {
      background-color: var(--adm-surface-subtle);
      color: var(--adm-text-muted);
      border-color: var(--adm-border);
    }

    .ui-badge--accent {
      background-color: var(--adm-accent-soft);
      color: var(--adm-accent-text);
      border-color: var(--adm-accent-border);
    }

    .ui-badge--success {
      background-color: var(--adm-success-bg);
      color: var(--adm-success);
      border-color: var(--adm-success-border);
    }

    .ui-badge--warning {
      background-color: var(--adm-warning-bg);
      color: var(--adm-warning);
      border-color: var(--adm-warning-border);
    }

    .ui-badge--danger {
      background-color: var(--adm-danger-bg);
      color: var(--adm-danger);
      border-color: var(--adm-danger-border);
    }

    .ui-badge--info {
      background-color: var(--adm-info-bg);
      color: var(--adm-info);
      border-color: var(--adm-info-border);
    }
  `,
  template: `
    <span class="ui-badge" [class]="'ui-badge ui-badge--' + tone()">
      @if (dot()) {
        <span class="ui-badge__dot" aria-hidden="true"></span>
      }
      <ng-content />
    </span>
  `,
})
export class UiBadge {
  readonly tone = input<UiBadgeTone>('neutral');
  readonly dot = input(false);
}
