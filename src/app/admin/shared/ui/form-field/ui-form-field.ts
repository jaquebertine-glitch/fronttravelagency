import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }

    .ui-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ui-field__label {
      font-size: 13px;
      font-weight: 500;
      color: var(--adm-text);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .ui-field__req {
      color: var(--adm-danger);
      font-weight: 600;
    }

    .ui-field__hint {
      font-size: 12px;
      color: var(--adm-text-muted);
    }

    .ui-field__error {
      font-size: 12px;
      color: var(--adm-danger);
      font-weight: 500;
    }
  `,
  template: `
    <div class="ui-field">
      @if (label()) {
        <label class="ui-field__label" [attr.for]="forId() || null">
          <span>{{ label() }}</span>
          @if (required()) {
            <span class="ui-field__req" aria-hidden="true">*</span>
          }
        </label>
      }
      <ng-content />
      @if (error()) {
        <p class="ui-field__error" role="alert">{{ error() }}</p>
      } @else if (hint()) {
        <p class="ui-field__hint">{{ hint() }}</p>
      }
    </div>
  `,
})
export class UiFormField {
  readonly label = input('');
  readonly forId = input('');
  readonly required = input(false);
  readonly hint = input('');
  readonly error = input('');
}
