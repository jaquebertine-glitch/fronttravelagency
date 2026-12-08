import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { AdminI18n } from '../../../admin-i18n';
import { UiIcon } from '../icon/ui-icon';
import { ToastService } from '../toast/toast.service';

export type UiTextareaMode = 'editorial' | 'notes' | 'lines';

interface InlineRun {
  kind: 'text' | 'bold' | 'italic' | 'code';
  text: string;
}

type PreviewBlock =
  | { kind: 'heading'; runs: InlineRun[] }
  | { kind: 'paragraph'; runs: InlineRun[] }
  | { kind: 'ul'; items: InlineRun[][] }
  | { kind: 'ol'; items: InlineRun[][] }
  | { kind: 'hr' };

@Component({
  selector: 'ui-textarea',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }

    .ui-tx-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1240;
      background-color: rgba(11, 25, 29, 0.58);
    }

    .ui-tx {
      display: flex;
      flex-direction: column;
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
      border-radius: var(--adm-radius-md);
      overflow: hidden;
      transition: border-color 0.15s ease;
    }

    .ui-tx:hover:not(.is-disabled) {
      border-color: var(--adm-border-strong);
    }

    .ui-tx:focus-within:not(.is-disabled) {
      border-color: var(--adm-accent);
    }

    .ui-tx.is-invalid {
      border-color: var(--adm-danger);
    }

    .ui-tx.is-disabled {
      opacity: 0.6;
      background-color: var(--adm-surface-subtle);
    }

    .ui-tx.is-fullscreen {
      position: fixed;
      inset: 24px;
      z-index: 1250;
      border-color: var(--adm-border-strong);
      border-radius: var(--adm-radius-lg);
    }

    @media (max-width: 640px) {
      .ui-tx.is-fullscreen {
        inset: 10px;
      }
    }

    /*=============== TOOLBAR ===============*/
    .ui-tx__bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 6px 8px;
      background-color: var(--adm-surface-subtle);
      border-bottom: 1px solid var(--adm-border);
    }

    .ui-tx__group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px;
    }

    .ui-tx__sep {
      width: 1px;
      height: 18px;
      background-color: var(--adm-border);
      margin: 0 4px;
    }

    .ui-tx__tool {
      height: 28px;
      min-width: 28px;
      padding: 0 7px;
      border-radius: var(--adm-radius-sm);
      background: transparent;
      border: 1px solid transparent;
      color: var(--adm-text-muted);
      font-size: 12px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      white-space: nowrap;
      transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
    }

    .ui-tx__tool:hover:not(:disabled) {
      background-color: var(--adm-surface);
      border-color: var(--adm-border);
      color: var(--adm-text);
    }

    .ui-tx__tool.is-active {
      background-color: var(--adm-accent-soft);
      border-color: var(--adm-accent-border);
      color: var(--adm-accent-text);
    }

    .ui-tx__tool:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .ui-tx__tabs {
      display: inline-flex;
      padding: 2px;
      gap: 2px;
      border-radius: var(--adm-radius-sm);
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
    }

    .ui-tx__tab {
      height: 24px;
      padding: 0 9px;
      border-radius: 0;
      background: transparent;
      color: var(--adm-text-muted);
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      transition: background-color 0.12s ease, color 0.12s ease;
    }

    .ui-tx__tab:hover {
      color: var(--adm-text);
    }

    .ui-tx__tab.is-active {
      background-color: var(--adm-accent);
      color: var(--adm-accent-fg);
      font-weight: 600;
    }

    /*=============== PRESETS & FIND BAR ===============*/
    .ui-tx__subbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      padding: 7px 10px;
      background-color: var(--adm-surface);
      border-bottom: 1px solid var(--adm-border);
    }

    .ui-tx__subbar-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--adm-text-subtle);
      margin-right: 2px;
    }

    .ui-tx__preset {
      padding: 3px 8px;
      border-radius: var(--adm-radius-sm);
      border: 1px solid var(--adm-border);
      background-color: var(--adm-surface-subtle);
      color: var(--adm-text);
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      transition: background-color 0.12s ease, border-color 0.12s ease;
    }

    .ui-tx__preset:hover:not(:disabled) {
      background-color: var(--adm-accent-soft);
      border-color: var(--adm-accent-border);
      color: var(--adm-accent-text);
    }

    .ui-tx__find {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background-color: var(--adm-surface-subtle);
      border-bottom: 1px solid var(--adm-border);
    }

    .ui-tx__find-input {
      height: 30px;
      min-width: 140px;
      flex: 1;
      padding: 0 9px;
      border-radius: var(--adm-radius-sm);
      border: 1px solid var(--adm-border);
      background-color: var(--adm-surface);
      color: var(--adm-text);
      font-size: 12px;
    }

    .ui-tx__find-input:focus {
      outline: none;
      border-color: var(--adm-accent);
    }

    .ui-tx__find-count {
      font-size: 12px;
      color: var(--adm-text-muted);
      white-space: nowrap;
    }

    /*=============== EDITOR AREA ===============*/
    .ui-tx__body {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .ui-tx__input {
      width: 100%;
      flex: 1;
      border: none;
      background: transparent;
      color: var(--adm-text);
      padding: 12px 14px;
      font-family: var(--adm-font);
      font-size: 14px;
      line-height: 1.6;
      resize: vertical;
      outline: none;
      min-height: 104px;
    }

    .ui-tx__input--mono {
      font-family: var(--adm-font-mono);
      font-size: 13px;
      line-height: 1.55;
    }

    .ui-tx.is-fullscreen .ui-tx__input {
      resize: none;
      max-height: none !important;
      padding: 18px 22px;
    }

    .ui-tx__input::placeholder {
      color: var(--adm-text-subtle);
    }

    /*=============== SAFE PREVIEW ===============*/
    .ui-tx__preview {
      flex: 1;
      padding: 14px 16px;
      min-height: 104px;
      overflow-y: auto;
      font-size: 14px;
      line-height: 1.65;
      color: var(--adm-text);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ui-tx.is-fullscreen .ui-tx__preview {
      padding: 20px 24px;
    }

    .ui-tx__preview-empty {
      color: var(--adm-text-subtle);
      font-style: italic;
    }

    .ui-tx__preview h4 {
      font-size: 15px;
      font-weight: 700;
      color: var(--adm-text);
      margin: 2px 0 0;
    }

    .ui-tx__preview p {
      margin: 0;
    }

    .ui-tx__preview ul,
    .ui-tx__preview ol {
      margin: 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ui-tx__preview hr {
      border: none;
      border-top: 1px solid var(--adm-border);
      margin: 4px 0;
    }

    .ui-tx__preview code {
      font-family: var(--adm-font-mono);
      font-size: 12px;
      padding: 1px 5px;
      border-radius: 0;
      background-color: var(--adm-surface-subtle);
      border: 1px solid var(--adm-border);
    }

    /*=============== FOOTER METRICS ===============*/
    .ui-tx__foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 12px;
      background-color: var(--adm-surface-subtle);
      border-top: 1px solid var(--adm-border);
      font-size: 11px;
      color: var(--adm-text-muted);
    }

    .ui-tx__metrics {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .ui-tx__metric-warn {
      color: var(--adm-warning);
      font-weight: 600;
    }

    .ui-tx__metric-danger {
      color: var(--adm-danger);
      font-weight: 600;
    }

    .ui-tx__hint {
      color: var(--adm-text-subtle);
    }

    @media (max-width: 720px) {
      .ui-tx__hint {
        display: none;
      }
    }
  `,
  template: `
    @if (fullscreen()) {
      <div class="ui-tx-backdrop" (click)="fullscreen.set(false)" aria-hidden="true"></div>
    }

    <div
      class="ui-tx"
      [class.is-invalid]="invalid()"
      [class.is-disabled]="disabled()"
      [class.is-fullscreen]="fullscreen()"
    >
      <!-- Barre d'outils -->
      <div class="ui-tx__bar" role="toolbar" [attr.aria-label]="t('adm.tx.toolbarAria')">
        <div class="ui-tx__group">
          @if (mode() === 'editorial') {
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.boldTitle')"
              [attr.aria-label]="t('adm.tx.boldAria')"
              [disabled]="disabled() || previewing()"
              (click)="wrapSelection('**', '**', t('adm.tx.boldSample'))"
            >
              <ui-icon name="bold" [size]="14" />
            </button>
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.headingTitle')"
              [attr.aria-label]="t('adm.tx.headingAria')"
              [disabled]="disabled() || previewing()"
              (click)="prefixLines('### ')"
            >
              <ui-icon name="heading" [size]="14" />
            </button>
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.ulTitle')"
              [attr.aria-label]="t('adm.tx.ulAria')"
              [disabled]="disabled() || previewing()"
              (click)="prefixLines('- ')"
            >
              <ui-icon name="list" [size]="14" />
            </button>
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.olTitle')"
              [attr.aria-label]="t('adm.tx.olAria')"
              [disabled]="disabled() || previewing()"
              (click)="numberLines()"
            >
              <ui-icon name="list-ordered" [size]="14" />
            </button>
            <span class="ui-tx__sep" aria-hidden="true"></span>
          }

          @if (mode() === 'lines') {
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.dedupeTitle')"
              [disabled]="disabled() || !value().trim()"
              (click)="dedupeLines()"
            >
              <span>{{ t('adm.tx.dedupe') }}</span>
            </button>
            <button
              type="button"
              class="ui-tx__tool"
              [title]="t('adm.tx.sortTitle')"
              [disabled]="disabled() || !value().trim()"
              (click)="sortLines()"
            >
              <span>{{ t('adm.tx.sort') }}</span>
            </button>
            <span class="ui-tx__sep" aria-hidden="true"></span>
          }

          <button
            type="button"
            class="ui-tx__tool"
            [title]="t('adm.tx.undoTitle')"
            [attr.aria-label]="t('adm.tx.undoAria')"
            [disabled]="disabled() || !canUndo()"
            (click)="undo()"
          >
            <ui-icon name="undo-2" [size]="14" />
          </button>
          <button
            type="button"
            class="ui-tx__tool"
            [title]="t('adm.tx.redoTitle')"
            [attr.aria-label]="t('adm.tx.redoAria')"
            [disabled]="disabled() || !canRedo()"
            (click)="redo()"
          >
            <ui-icon name="redo-2" [size]="14" />
          </button>

          <span class="ui-tx__sep" aria-hidden="true"></span>

          <button
            type="button"
            class="ui-tx__tool"
            [class.is-active]="findOpen()"
            [title]="t('adm.tx.findTitle')"
            [attr.aria-label]="t('adm.tx.findAria')"
            [disabled]="disabled() || previewing()"
            (click)="toggleFind()"
          >
            <ui-icon name="search" [size]="14" />
          </button>

          <button
            type="button"
            class="ui-tx__tool"
            [title]="t('adm.tx.cleanTitle')"
            [attr.aria-label]="t('adm.tx.cleanAria')"
            [disabled]="disabled() || previewing() || !value()"
            (click)="cleanWhitespace()"
          >
            <ui-icon name="eraser" [size]="14" />
          </button>
        </div>

        <div class="ui-tx__group">
          @if (mode() === 'editorial' && allowPreview()) {
            <div class="ui-tx__tabs" role="tablist" [attr.aria-label]="t('adm.tx.modeAria')">
              <button
                type="button"
                role="tab"
                class="ui-tx__tab"
                [class.is-active]="!previewing()"
                [attr.aria-selected]="!previewing()"
                (click)="previewing.set(false)"
              >
                {{ t('adm.tx.write') }}
              </button>
              <button
                type="button"
                role="tab"
                class="ui-tx__tab"
                [class.is-active]="previewing()"
                [attr.aria-selected]="previewing()"
                (click)="previewing.set(true); findOpen.set(false)"
              >
                {{ t('adm.tx.preview') }}
              </button>
            </div>
            <span class="ui-tx__sep" aria-hidden="true"></span>
          }

          <button
            type="button"
            class="ui-tx__tool"
            [title]="copied() ? t('adm.tx.copied') : t('adm.tx.copyTitle')"
            [attr.aria-label]="t('adm.tx.copyAria')"
            [disabled]="!value()"
            (click)="copyText()"
          >
            <ui-icon [name]="copied() ? 'check' : 'copy'" [size]="14" />
          </button>

          <button
            type="button"
            class="ui-tx__tool"
            [title]="t('adm.tx.clearTitle')"
            [attr.aria-label]="t('adm.tx.clearAria')"
            [disabled]="disabled() || !value()"
            (click)="clearAll()"
          >
            <ui-icon name="trash-2" [size]="14" />
          </button>

          <button
            type="button"
            class="ui-tx__tool"
            [class.is-active]="fullscreen()"
            [title]="fullscreen() ? t('adm.tx.exitFs') : t('adm.tx.enterFs')"
            [attr.aria-label]="fullscreen() ? t('adm.tx.exitFsAria') : t('adm.tx.enterFsAria')"
            (click)="toggleFullscreen()"
          >
            <ui-icon [name]="fullscreen() ? 'minimize-2' : 'maximize-2'" [size]="14" />
          </button>
        </div>
      </div>

      <!-- Modèles rapides (si configurés) -->
      @if (presets().length > 0 && !previewing()) {
        <div class="ui-tx__subbar">
          <span class="ui-tx__subbar-label">{{ t('adm.tx.presetsLabel') }}</span>
          @for (p of presets(); track p) {
            <button
              type="button"
              class="ui-tx__preset"
              [disabled]="disabled()"
              (click)="insertPreset(p)"
            >
              + {{ p }}
            </button>
          }
        </div>
      }

      <!-- Barre Rechercher & Remplacer -->
      @if (findOpen() && !previewing()) {
        <div class="ui-tx__find">
          <input
            #findInput
            type="text"
            class="ui-tx__find-input"
            [placeholder]="t('adm.tx.findPh')"
            [attr.aria-label]="t('adm.tx.findInputAria')"
            [value]="findQuery()"
            (input)="findQuery.set($any($event.target).value)"
          />
          <input
            type="text"
            class="ui-tx__find-input"
            [placeholder]="t('adm.tx.replacePh')"
            [attr.aria-label]="t('adm.tx.replaceInputAria')"
            [value]="replaceQuery()"
            (input)="replaceQuery.set($any($event.target).value)"
          />
          <span class="ui-tx__find-count adm-tabular">
            {{ matchCountLabel() }}
          </span>
          <button
            type="button"
            class="ui-tx__preset"
            [disabled]="!findQuery() || matchCount() === 0"
            (click)="replaceAll()"
          >
            {{ t('adm.tx.replaceAll') }}
          </button>
          <button
            type="button"
            class="ui-tx__tool"
            [attr.aria-label]="t('adm.tx.closeFindAria')"
            (click)="findOpen.set(false)"
          >
            <ui-icon name="x" [size]="14" />
          </button>
        </div>
      }

      <!-- Zone d'édition ou Aperçu -->
      <div class="ui-tx__body">
        @if (previewing()) {
          <div class="ui-tx__preview" [style.minHeight.px]="minHeightPx()">
            @if (previewBlocks().length === 0) {
              <p class="ui-tx__preview-empty">{{ t('adm.tx.previewEmpty') }}</p>
            } @else {
              @for (block of previewBlocks(); track $index) {
                @switch (block.kind) {
                  @case ('heading') {
                    <h4>
                      @for (run of block.runs; track $index) {
                        @switch (run.kind) {
                          @case ('bold') { <strong>{{ run.text }}</strong> }
                          @case ('italic') { <em>{{ run.text }}</em> }
                          @case ('code') { <code>{{ run.text }}</code> }
                          @default { {{ run.text }} }
                        }
                      }
                    </h4>
                  }
                  @case ('ul') {
                    <ul>
                      @for (item of block.items; track $index) {
                        <li>
                          @for (run of item; track $index) {
                            @switch (run.kind) {
                              @case ('bold') { <strong>{{ run.text }}</strong> }
                              @case ('italic') { <em>{{ run.text }}</em> }
                              @case ('code') { <code>{{ run.text }}</code> }
                              @default { {{ run.text }} }
                            }
                          }
                        </li>
                      }
                    </ul>
                  }
                  @case ('ol') {
                    <ol>
                      @for (item of block.items; track $index) {
                        <li>
                          @for (run of item; track $index) {
                            @switch (run.kind) {
                              @case ('bold') { <strong>{{ run.text }}</strong> }
                              @case ('italic') { <em>{{ run.text }}</em> }
                              @case ('code') { <code>{{ run.text }}</code> }
                              @default { {{ run.text }} }
                            }
                          }
                        </li>
                      }
                    </ol>
                  }
                  @case ('hr') {
                    <hr />
                  }
                  @default {
                    <p>
                      @for (run of block.runs; track $index) {
                        @switch (run.kind) {
                          @case ('bold') { <strong>{{ run.text }}</strong> }
                          @case ('italic') { <em>{{ run.text }}</em> }
                          @case ('code') { <code>{{ run.text }}</code> }
                          @default { {{ run.text }} }
                        }
                      }
                    </p>
                  }
                }
              }
            }
          </div>
        } @else {
          <textarea
            #textareaEl
            class="ui-tx__input"
            [class.ui-tx__input--mono]="mode() === 'lines'"
            [id]="inputId() || null"
            [attr.aria-label]="ariaLabel() || null"
            [attr.aria-invalid]="invalid() || null"
            [attr.maxlength]="maxLength()"
            [placeholder]="placeholder()"
            [rows]="rows()"
            [disabled]="disabled()"
            [style.minHeight.px]="minHeightPx()"
            [value]="value()"
            (input)="onNativeInput($event)"
            (keydown)="onKeydown($event)"
          ></textarea>
        }
      </div>

      <!-- Pied de statistiques -->
      <div class="ui-tx__foot">
        <div class="ui-tx__metrics adm-tabular">
          <span
            [class.ui-tx__metric-warn]="nearLimit()"
            [class.ui-tx__metric-danger]="overLimit()"
          >
            {{ charsLabel() }}
          </span>
          <span aria-hidden="true">·</span>
          @if (mode() === 'lines') {
            <span>{{ activeLinesLabel() }}</span>
          } @else {
            <span>{{ wordsLabel() }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ linesLabel() }}</span>
            @if (wordCount() >= 40 && mode() === 'editorial') {
              <span aria-hidden="true">·</span>
              <span>{{ readTimeLabel() }}</span>
            }
          }
        </div>

        <span class="ui-tx__hint">
          @if (fullscreen()) {
            {{ t('adm.tx.hintFs') }}
          } @else if (mode() === 'editorial') {
            {{ t('adm.tx.hintEditorial') }}
          } @else {
            {{ t('adm.tx.hintNotes') }}
          }
        </span>
      </div>
    </div>
  `,
})
export class UiTextarea {
  private readonly toast = inject(ToastService);
  protected readonly adm = inject(AdminI18n);
  protected readonly t = this.adm.t;

  readonly value = model<string>('');
  readonly inputId = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly placeholder = input<string>('');
  readonly rows = input<number>(4);
  readonly maxLength = input<number | null>(null);
  readonly invalid = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly mode = input<UiTextareaMode>('editorial');
  readonly presets = input<string[]>([]);
  readonly allowPreview = input<boolean>(true);

  private readonly textareaEl = viewChild<ElementRef<HTMLTextAreaElement>>('textareaEl');
  private readonly findInput = viewChild<ElementRef<HTMLInputElement>>('findInput');

  protected readonly previewing = signal(false);
  protected readonly fullscreen = signal(false);
  protected readonly findOpen = signal(false);
  protected readonly findQuery = signal('');
  protected readonly replaceQuery = signal('');
  protected readonly copied = signal(false);

  private readonly history = signal<string[]>(['']);
  private readonly historyIndex = signal(0);
  private lastInternalValue = '';
  private copyTimer?: ReturnType<typeof setTimeout>;

  protected readonly minHeightPx = computed(() => Math.max(88, this.rows() * 24 + 16));
  protected readonly charCount = computed(() => this.value().length);
  protected readonly wordCount = computed(() => {
    const trimmed = this.value().trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  });
  protected readonly lineCount = computed(() => (this.value() === '' ? 0 : this.value().split('\n').length));
  protected readonly nonEmptyLineCount = computed(() =>
    this.value()
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean).length,
  );
  protected readonly readingMinutes = computed(() => Math.max(1, Math.ceil(this.wordCount() / 180)));

  protected readonly nearLimit = computed(() => {
    const max = this.maxLength();
    return !!max && this.charCount() >= max * 0.85 && this.charCount() < max;
  });
  protected readonly overLimit = computed(() => {
    const max = this.maxLength();
    return !!max && this.charCount() >= max;
  });

  protected readonly canUndo = computed(() => this.historyIndex() > 0);
  protected readonly canRedo = computed(() => this.historyIndex() < this.history().length - 1);

  protected readonly matchCount = computed(() => {
    const q = this.findQuery();
    if (!q) return 0;
    const text = this.value().toLowerCase();
    const needle = q.toLowerCase();
    let count = 0;
    let pos = 0;
    while ((pos = text.indexOf(needle, pos)) !== -1) {
      count++;
      pos += needle.length;
    }
    return count;
  });

  protected readonly matchCountLabel = computed(() => {
    const n = this.matchCount();
    return this.t(n > 1 ? 'adm.tx.matchMany' : 'adm.tx.matchOne', { n });
  });

  protected readonly charsLabel = computed(() => {
    const count = this.charCount();
    const max = this.maxLength();
    return max ? this.t('adm.tx.charsLimit', { count, max }) : this.t('adm.tx.chars', { count });
  });

  protected readonly activeLinesLabel = computed(() => {
    const n = this.nonEmptyLineCount();
    return this.t(n > 1 ? 'adm.tx.activeMany' : 'adm.tx.activeOne', { n });
  });

  protected readonly wordsLabel = computed(() => {
    const n = this.wordCount();
    return this.t(n > 1 ? 'adm.tx.wordMany' : 'adm.tx.wordOne', { n });
  });

  protected readonly linesLabel = computed(() => {
    const n = this.lineCount();
    return this.t(n > 1 ? 'adm.tx.lineMany' : 'adm.tx.lineOne', { n });
  });

  protected readonly readTimeLabel = computed(() =>
    this.t('adm.tx.readTime', { n: this.readingMinutes() }),
  );

  protected readonly previewBlocks = computed(() => parsePreview(this.value()));

  constructor() {
    effect(() => {
      const val = this.value();
      if (val !== this.lastInternalValue) {
        this.lastInternalValue = val;
        this.history.set([val]);
        this.historyIndex.set(0);
      }
      queueMicrotask(() => this.autoResize());
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.fullscreen()) {
      this.fullscreen.set(false);
    } else if (this.findOpen()) {
      this.findOpen.set(false);
    }
  }

  protected onNativeInput(event: Event): void {
    const next = (event.target as HTMLTextAreaElement).value;
    this.commitValue(next);
    this.autoResize();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === 'b' && this.mode() === 'editorial') {
      event.preventDefault();
      this.wrapSelection('**', '**', this.t('adm.tx.boldSample'));
    } else if (mod && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      this.toggleFind();
    } else if (mod && event.key.toLowerCase() === 'z' && !event.shiftKey && this.canUndo()) {
      event.preventDefault();
      this.undo();
    } else if (((mod && event.key.toLowerCase() === 'y') || (mod && event.shiftKey && event.key.toLowerCase() === 'z')) && this.canRedo()) {
      event.preventDefault();
      this.redo();
    }
  }

  protected wrapSelection(before: string, after: string, fallback: string): void {
    const el = this.textareaEl()?.nativeElement;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const val = this.value();
    const selected = val.slice(start, end) || fallback;
    const next = val.slice(0, start) + before + selected + after + val.slice(end);
    this.commitValue(next);
    this.restoreSelection(start + before.length, start + before.length + selected.length);
  }

  protected prefixLines(prefix: string): void {
    const el = this.textareaEl()?.nativeElement;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const val = this.value();
    const lineStart = val.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const lineEndRaw = val.indexOf('\n', end);
    const lineEnd = lineEndRaw === -1 ? val.length : lineEndRaw;
    const block = val.slice(lineStart, lineEnd);
    const lines = (block || '').split('\n');
    const allPrefixed = lines.every((l) => l.startsWith(prefix));
    const updated = lines
      .map((l) => (allPrefixed ? l.slice(prefix.length) : l ? prefix + l : prefix))
      .join('\n');
    const next = val.slice(0, lineStart) + updated + val.slice(lineEnd);
    this.commitValue(next);
    this.restoreSelection(lineStart, lineStart + updated.length);
  }

  protected numberLines(): void {
    const el = this.textareaEl()?.nativeElement;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const val = this.value();
    const lineStart = val.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const lineEndRaw = val.indexOf('\n', end);
    const lineEnd = lineEndRaw === -1 ? val.length : lineEndRaw;
    const block = val.slice(lineStart, lineEnd);
    const lines = block.split('\n');
    const updated = lines.map((l, idx) => `${idx + 1}. ${l.replace(/^\d+\.\s*/, '')}`).join('\n');
    const next = val.slice(0, lineStart) + updated + val.slice(lineEnd);
    this.commitValue(next);
    this.restoreSelection(lineStart, lineStart + updated.length);
  }

  protected dedupeLines(): void {
    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const raw of this.value().split('\n')) {
      const line = raw.trim();
      if (!line || seen.has(line)) continue;
      seen.add(line);
      cleaned.push(line);
    }
    this.commitValue(cleaned.join('\n'));
    this.toast.info(this.t('adm.tx.toastDeduped'));
  }

  protected sortLines(): void {
    const locale = this.adm.lang();
    const lines = this.value()
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, locale));
    this.commitValue(lines.join('\n'));
  }

  protected cleanWhitespace(): void {
    const cleaned = this.value()
      .split('\n')
      .map((l) => l.replace(/[ \t]+$/g, '').replace(/ {2,}/g, ' '))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (cleaned !== this.value()) {
      this.commitValue(cleaned);
    }
  }

  protected insertPreset(text: string): void {
    const el = this.textareaEl()?.nativeElement;
    const current = this.value();
    if (!el) {
      this.commitValue(current ? `${current}\n${text}` : text);
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const needsSpace = start > 0 && !/\s$/.test(current.slice(0, start));
    const inserted = (needsSpace ? '\n' : '') + text;
    const next = current.slice(0, start) + inserted + current.slice(end);
    this.commitValue(next);
    this.restoreSelection(start + inserted.length, start + inserted.length);
  }

  protected toggleFind(): void {
    const next = !this.findOpen();
    this.findOpen.set(next);
    if (next) {
      queueMicrotask(() => this.findInput()?.nativeElement.focus());
    }
  }

  protected replaceAll(): void {
    const q = this.findQuery();
    if (!q) return;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const next = this.value().replace(new RegExp(escaped, 'gi'), this.replaceQuery());
    if (next !== this.value()) {
      this.commitValue(next);
      this.toast.success(this.t('adm.tx.toastReplaced'));
    }
  }

  protected undo(): void {
    if (!this.canUndo()) return;
    const idx = this.historyIndex() - 1;
    this.historyIndex.set(idx);
    const next = this.history()[idx];
    this.lastInternalValue = next;
    this.value.set(next);
    queueMicrotask(() => this.autoResize());
  }

  protected redo(): void {
    if (!this.canRedo()) return;
    const idx = this.historyIndex() + 1;
    this.historyIndex.set(idx);
    const next = this.history()[idx];
    this.lastInternalValue = next;
    this.value.set(next);
    queueMicrotask(() => this.autoResize());
  }

  protected copyText(): void {
    const val = this.value();
    if (!val || !navigator.clipboard) return;
    void navigator.clipboard.writeText(val).then(() => {
      this.copied.set(true);
      clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copied.set(false), 1500);
    });
  }

  protected clearAll(): void {
    if (!this.value()) return;
    this.commitValue('');
    queueMicrotask(() => this.textareaEl()?.nativeElement.focus());
  }

  protected toggleFullscreen(): void {
    this.fullscreen.update((v) => !v);
    queueMicrotask(() => {
      if (!this.previewing()) this.textareaEl()?.nativeElement.focus();
      this.autoResize();
    });
  }

  private commitValue(next: string): void {
    if (next === this.value()) return;
    const sliced = this.history().slice(0, this.historyIndex() + 1);
    const updated = [...sliced, next].slice(-40);
    this.history.set(updated);
    this.historyIndex.set(updated.length - 1);
    this.lastInternalValue = next;
    this.value.set(next);
  }

  private restoreSelection(start: number, end: number): void {
    queueMicrotask(() => {
      const el = this.textareaEl()?.nativeElement;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
      this.autoResize();
    });
  }

  private autoResize(): void {
    const el = this.textareaEl()?.nativeElement;
    if (!el || this.fullscreen()) {
      if (el) el.style.height = '';
      return;
    }
    el.style.height = 'auto';
    const min = this.minHeightPx();
    const max = 420;
    const target = Math.min(Math.max(el.scrollHeight, min), max);
    el.style.height = `${target}px`;
  }
}

function parsePreview(source: string): PreviewBlock[] {
  const trimmed = source.trim();
  if (!trimmed) return [];

  const blocks: PreviewBlock[] = [];
  const lines = source.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const clean = line.trim();

    if (!clean) {
      i++;
      continue;
    }

    if (/^---+$/.test(clean)) {
      blocks.push({ kind: 'hr' });
      i++;
      continue;
    }

    if (/^#{1,3}\s+/.test(clean)) {
      blocks.push({ kind: 'heading', runs: parseRuns(clean.replace(/^#{1,3}\s+/, '')) });
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(clean)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(parseRuns(lines[i].trim().replace(/^[-*]\s+/, '')));
        i++;
      }
      blocks.push({ kind: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(clean)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseRuns(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i++;
      }
      blocks.push({ kind: 'ol', items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ kind: 'paragraph', runs: parseRuns(paraLines.join(' ')) });
  }

  return blocks;
}

function parseRuns(text: string): InlineRun[] {
  const runs: InlineRun[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push({ kind: 'text', text: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**')) {
      runs.push({ kind: 'bold', text: token.slice(2, -2) });
    } else if (token.startsWith('*')) {
      runs.push({ kind: 'italic', text: token.slice(1, -1) });
    } else {
      runs.push({ kind: 'code', text: token.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    runs.push({ kind: 'text', text: text.slice(lastIndex) });
  }

  return runs;
}
