import { Component, input, model } from '@angular/core';
import { LText } from '../../i18n/i18n.service';
import { AdminBilingual } from './admin-bilingual';

export interface EditorField {
  key: string;
  label: string;
  multiline?: boolean;
}

export type EditorItem = Record<string, LText>;

/** Liste d'éléments dont chaque champ est bilingue (points forts, programme, informations clés…). */
@Component({
  selector: 'adm-list-editor',
  imports: [AdminBilingual],
  template: `
    <div class="adm__list">
      <div class="adm__list-head">
        <span class="adm__list-title">{{ label() }}</span>
        <button type="button" class="button adm__btn-sm" (click)="add()"><i class="ri-add-line"></i> {{ addLabel() }}</button>
      </div>

      @for (item of items(); track $index; let i = $index) {
        <div class="adm__list-item">
          <div class="adm__list-fields">
            @for (f of fields(); track f.key) {
              <adm-bilingual [label]="f.label" [multiline]="!!f.multiline" [value]="item[f.key]" (valueChange)="update(i, f.key, $event)" />
            }
          </div>
          <div class="adm__list-actions">
            <button type="button" class="adm__icon-btn" aria-label="Monter" [disabled]="i === 0" (click)="move(i, -1)"><i class="ri-arrow-up-s-line"></i></button>
            <button type="button" class="adm__icon-btn" aria-label="Descendre" [disabled]="i === items().length - 1" (click)="move(i, 1)"><i class="ri-arrow-down-s-line"></i></button>
            <button type="button" class="adm__icon-btn adm__icon-btn--danger" aria-label="Supprimer" (click)="remove(i)"><i class="ri-delete-bin-line"></i></button>
          </div>
        </div>
      } @empty {
        <p class="adm__muted">Aucun élément.</p>
      }
    </div>
  `,
})
export class AdminListEditor {
  readonly label = input.required<string>();
  readonly fields = input.required<EditorField[]>();
  readonly addLabel = input('Ajouter');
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
