import { Injectable, effect, signal } from '@angular/core';
import { STRINGS } from './strings';

export type Lang = 'fr' | 'en';
export type LText = Record<Lang, string>;

/** Raccourci pour écrire un texte bilingue : T('français', 'english') */
export const T = (fr: string, en: string): LText => ({ fr, en });

@Injectable({ providedIn: 'root' })
export class I18n {
  readonly lang = signal<Lang>(this.read());

  constructor() {
    effect(() => {
      const lang = this.lang();
      document.documentElement.lang = lang;
      try {
        localStorage.setItem('lang', lang);
      } catch {
        /* stockage indisponible */
      }
    });
  }

  /** Texte de l'interface : t('nav.home'), avec paramètres : t('x', { n: 3 }) */
  readonly t = (key: string, params?: Record<string, string | number>): string => {
    const entry = STRINGS[key];
    let text = entry ? entry[this.lang() === 'fr' ? 0 : 1] : key;
    if (params) {
      for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  };

  /** Prix par personne : « 204 € » / « €204 », ou « Sur demande » */
  readonly price = (p?: number): string => (p === undefined ? this.t('price.onRequest') : this.t('price.value', { n: p }));

  /** Texte bilingue des données (circuits, excursions…) */
  readonly l = (text: LText): string => text[this.lang()];

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  private read(): Lang {
    try {
      const saved = localStorage.getItem('lang');
      if (saved === 'fr' || saved === 'en') return saved;
    } catch {
      /* ignoré */
    }
    return 'fr';
  }
}
