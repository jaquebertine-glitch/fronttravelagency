import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }

    .ui-card {
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
      border-radius: var(--adm-radius-lg);
      overflow: hidden;
    }

    .ui-card__head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 24px;
      background-color: var(--adm-surface);
      border-bottom: 1px solid var(--adm-border);
    }

    .ui-card__title {
      font-size: 15px;
      font-weight: 600;
      color: var(--adm-text);
    }

    .ui-card__subtitle {
      font-size: 12px;
      color: var(--adm-text-muted);
      margin-top: 2px;
    }

    .ui-card__body {
      padding: 24px;
    }

    .ui-card__body--flush {
      padding: 0;
    }
  `,
  template: `
    <section class="ui-card">
      @if (title() || subtitle()) {
        <header class="ui-card__head">
          <div>
            @if (title()) {
              <h2 class="ui-card__title">{{ title() }}</h2>
            }
            @if (subtitle()) {
              <p class="ui-card__subtitle">{{ subtitle() }}</p>
            }
          </div>
          <ng-content select="[card-actions]" />
        </header>
      }
      <div class="ui-card__body" [class.ui-card__body--flush]="flush()">
        <ng-content />
      </div>
    </section>
  `,
})
export class UiCard {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly flush = input(false);
}
