import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiButton } from '../button/ui-button';
import { UiIcon, UiIconName } from '../icon/ui-icon';

@Component({
  selector: 'ui-empty-state',
  imports: [UiIcon, UiButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 48px 24px;
      gap: 12px;
    }

    .ui-empty__icon {
      width: 44px;
      height: 44px;
      border-radius: var(--adm-radius-full);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background-color: var(--adm-surface-subtle);
      color: var(--adm-text-muted);
      border: 1px solid var(--adm-border);
    }

    .ui-empty--error .ui-empty__icon {
      background-color: var(--adm-danger-bg);
      color: var(--adm-danger);
      border-color: var(--adm-danger-border);
    }

    .ui-empty__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--adm-text);
    }

    .ui-empty__desc {
      font-size: 13px;
      color: var(--adm-text-muted);
      max-width: 380px;
    }

    .ui-empty__actions {
      margin-top: 4px;
    }
  `,
  template: `
    <div class="ui-empty" [class.ui-empty--error]="tone() === 'error'" [attr.role]="tone() === 'error' ? 'alert' : null">
      <div class="ui-empty__icon" aria-hidden="true">
        <ui-icon [name]="resolvedIcon()" [size]="20" />
      </div>
      <h3 class="ui-empty__title">{{ title() }}</h3>
      @if (description()) {
        <p class="ui-empty__desc">{{ description() }}</p>
      }
      @if (actionLabel()) {
        <div class="ui-empty__actions">
          <button type="button" uiButton variant="secondary" size="sm" (click)="action.emit()">
            @if (tone() === 'error') {
              <ui-icon name="refresh-cw" [size]="14" />
            }
            {{ actionLabel() }}
          </button>
        </div>
      }
    </div>
  `,
})
export class UiEmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly icon = input<UiIconName>();
  readonly tone = input<'empty' | 'error'>('empty');
  readonly actionLabel = input<string>('');
  readonly action = output<void>();

  protected resolvedIcon(): UiIconName {
    return this.icon() ?? (this.tone() === 'error' ? 'alert-triangle' : 'inbox');
  }
}
