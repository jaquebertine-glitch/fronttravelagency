import { ChangeDetectionStrategy, Component, inject, input, model } from '@angular/core';
import { LText } from '../../i18n/i18n.service';
import { AdminI18n } from '../admin-i18n';
import { AdminBilingual } from './admin-bilingual';
import { UiButton } from './ui/button/ui-button';
import { UiIcon } from './ui/icon/ui-icon';

export interface EditorField {
  key: string;
  label: string;
  multiline?: boolean;
}

export type EditorItem = Record<string, LText>;

/** Liste d'éléments dont chaque champ est bilingue (points forts, programme, informations clés…). */
@Component({
  selector: 'adm-list-editor',
  imports: [AdminBilingual, UiButton, UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .adm-le {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--adm-border);
    }

    .adm-le:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }

    .adm-le__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .adm-le__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--adm-text);
    }

    .adm-le__empty {
      padding: 14px 16px;
      border: 1px dashed var(--adm-border);
      border-radius: var(--adm-radius-md);
      font-size: 13px;
      color: var(--adm-text-muted);
      text-align: center;
    }

    .adm-le__item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
      background-color: var(--adm-surface-subtle);
      border: 1px solid var(--adm-border);
      border-radius: var(--adm-radius-md);
    }

    .adm-le__index {
      width: 24px;
      height: 24px;
      border-radius: var(--adm-radius-sm);
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
      font-size: 12px;
      font-weight: 600;
      color: var(--adm-text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .adm-le__fields {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .adm-le__actions {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex-shrink: 0;
    }
  `,
  template: `
    <div class="adm-le">
      <div class="adm-le__head">
        <span class="adm-le__title">{{ label() }}</span>
        <button type="button" uiButton variant="secondary" size="sm" (click)="add()">
          <ui-icon name="plus" [size]="14" />
          {{ addLabel() || t('adm.common.add') }}
        </button>
      </div>

      @for (item of items(); track $index; let i = $index) {
        <div class="adm-le__item">
          <span class="adm-le__index adm-tabular" aria-hidden="true">{{ i + 1 }}</span>
          <div class="adm-le__fields">
            @for (f of fields(); track f.key) {
              <adm-bilingual
                [label]="f.label"
                [multiline]="!!f.multiline"
                [value]="item[f.key]"
                (valueChange)="update(i, f.key, $event)"
              />
            }
          </div>
          <div class="adm-le__actions">
            <button
              type="button"
              class="adm-icon-btn"
              [attr.aria-label]="t('adm.le.moveUp')"
              [disabled]="i === 0"
              (click)="move(i, -1)"
            >
              <ui-icon name="chevron-up" [size]="15" />
            </button>
            <button
              type="button"
              class="adm-icon-btn"
              [attr.aria-label]="t('adm.le.moveDown')"
              [disabled]="i === items().length - 1"
              (click)="move(i, 1)"
            >
              <ui-icon name="chevron-down" [size]="15" />
            </button>
            <button
              type="button"
              class="adm-icon-btn adm-icon-btn--danger"
              [attr.aria-label]="t('adm.le.remove')"
              (click)="remove(i)"
            >
              <ui-icon name="trash-2" [size]="15" />
            </button>
          </div>
        </div>
      } @empty {
        <p class="adm-le__empty">{{ t('adm.le.empty') }}</p>
      }
    </div>
  `,
})
export class AdminListEditor {
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  readonly label = input.required<string>();
  readonly fields = input.required<EditorField[]>();
  readonly addLabel = input('');
  readonly items = model<EditorItem[]>([]);

  protected add(): void {
    const blank: EditorItem = {};
    for (const f of this.fields()) blank[f.key] = { fr: '', en: '' };
    this.items.update((list) => [...list, blank]);
  }

  protected remove(index: number): void {
    this.items.update((list) => list.filter((_, i) => i !== index));
  }

  protected move(index: number, delta: number): void {
    this.items.update((list) => {
      const copy = [...list];
      const target = index + delta;
      if (target < 0 || target >= copy.length) return copy;
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  protected update(index: number, key: string, value: LText): void {
    this.items.update((list) => list.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }
}
