import { Component, input, model } from '@angular/core';
import { LText } from '../../i18n/i18n.service';

/** Champ de texte en deux langues (français / anglais). */
@Component({
  selector: 'adm-bilingual',
  template: `
    <div class="adm__bi">
      <span class="booking__label">{{ label() }}@if (required()) { <b class="adm__req">*</b> }</span>
      <div class="adm__grid-2">
        @if (multiline()) {
          <textarea class="booking__field bk__textarea" [rows]="rows()" placeholder="Français" aria-label="Français" [value]="value().fr" (input)="set('fr', $event)"></textarea>
          <textarea class="booking__field bk__textarea" [rows]="rows()" placeholder="English" aria-label="English" [value]="value().en" (input)="set('en', $event)"></textarea>
        } @else {
          <input type="text" class="booking__field" placeholder="Français" aria-label="Français" [value]="value().fr" (input)="set('fr', $event)">
          <input type="text" class="booking__field" placeholder="English" aria-label="English" [value]="value().en" (input)="set('en', $event)">
        }
      </div>
    </div>
  `,
})
export class AdminBilingual {
  readonly label = input('');
  readonly multiline = input(false);
  readonly rows = input(3);
  readonly required = input(false);
  readonly value = model<LText>({ fr: '', en: '' });

  protected set(lang: 'fr' | 'en', event: Event): void {
    const text = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.value.update((v) => ({ ...v, [lang]: text }));
  }
}
