import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { LText } from '../../i18n/i18n.service';
import { UiTextarea } from './ui/textarea/ui-textarea';

/** Champ de texte en deux langues (français / anglais). */
@Component({
  selector: 'adm-bilingual',
  imports: [UiTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .adm-bi {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .adm-bi__label {
      font-size: 13px;
      font-weight: 500;
      color: var(--adm-text);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .adm-bi__req {
      color: var(--adm-danger);
      font-weight: 600;
    }

    .adm-bi__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    @media (min-width: 640px) {
      .adm-bi__grid {
        grid-template-columns: 1fr 1fr;
      }
    }

    .adm-bi__col {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .adm-bi__lang {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--adm-text-subtle);
    }

    .adm-bi__error {
      font-size: 12px;
      color: var(--adm-danger);
      font-weight: 500;
    }
  `,
  template: `
    <div class="adm-bi">
      @if (label()) {
        <span class="adm-bi__label">
          {{ label() }}
          @if (required()) {
            <span class="adm-bi__req" aria-hidden="true">*</span>
          }
        </span>
      }
      <div class="adm-bi__grid">
        <div class="adm-bi__col">
          <span class="adm-bi__lang">FR</span>
          @if (multiline()) {
            <ui-textarea
              mode="editorial"
              [rows]="rows()"
              [invalid]="!!error() && !value().fr.trim()"
              placeholder="Version française"
              [ariaLabel]="(label() || 'Champ') + ' (Français)'"
              [value]="value().fr"
              (valueChange)="setValue('fr', $event)"
            />
          } @else {
            <input
              type="text"
              class="adm-input"
              [class.is-invalid]="!!error() && !value().fr.trim()"
              placeholder="Version française"
              [attr.aria-label]="(label() || 'Champ') + ' (Français)'"
              [value]="value().fr"
              (input)="set('fr', $event)"
            />
          }
        </div>
        <div class="adm-bi__col">
          <span class="adm-bi__lang">EN</span>
          @if (multiline()) {
            <ui-textarea
              mode="editorial"
              [rows]="rows()"
              [invalid]="!!error() && !value().en.trim()"
              placeholder="English version"
              [ariaLabel]="(label() || 'Field') + ' (English)'"
              [value]="value().en"
              (valueChange)="setValue('en', $event)"
            />
          } @else {
            <input
              type="text"
              class="adm-input"
              [class.is-invalid]="!!error() && !value().en.trim()"
              placeholder="English version"
              [attr.aria-label]="(label() || 'Field') + ' (English)'"
              [value]="value().en"
              (input)="set('en', $event)"
            />
          }
        </div>
      </div>
      @if (error()) {
        <p class="adm-bi__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
})
export class AdminBilingual {
  readonly label = input('');
  readonly multiline = input(false);
  readonly rows = input(3);
  readonly required = input(false);
  readonly error = input('');
  readonly value = model<LText>({ fr: '', en: '' });

  protected set(lang: 'fr' | 'en', event: Event): void {
    const text = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.setValue(lang, text);
  }

  protected setValue(lang: 'fr' | 'en', text: string): void {
    this.value.update((v) => ({ ...v, [lang]: text }));
  }
}
