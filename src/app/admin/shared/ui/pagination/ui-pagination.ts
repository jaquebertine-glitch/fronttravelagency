import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { UiIcon } from '../icon/ui-icon';

@Component({
  selector: 'ui-pagination',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-pag {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      border-top: 1px solid var(--adm-border);
      background-color: var(--adm-surface);
    }

    .ui-pag__meta {
      font-size: 13px;
      color: var(--adm-text-muted);
    }

    .ui-pag__controls {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .ui-pag__btn {
      min-width: 32px;
      height: 32px;
      padding: 0 8px;
      border-radius: var(--adm-radius-sm);
      border: 1px solid var(--adm-border);
      background-color: var(--adm-surface);
      color: var(--adm-text);
      font-size: 13px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }

    .ui-pag__btn:hover:not(:disabled) {
      background-color: var(--adm-surface-hover);
      border-color: var(--adm-border-strong);
    }

    .ui-pag__btn.is-active {
      background-color: var(--adm-accent);
      border-color: var(--adm-accent);
      color: var(--adm-accent-fg);
    }

    .ui-pag__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .ui-pag__dots {
      padding: 0 6px;
      color: var(--adm-text-subtle);
      font-size: 13px;
    }
  `,
  template: `
    @if (lastPage() > 1 || total() > 0) {
      <nav class="ui-pag" aria-label="Pagination">
        <span class="ui-pag__meta adm-tabular">
          Page <strong>{{ page() }}</strong> sur <strong>{{ lastPage() }}</strong> · {{ total() }} résultat{{ total() > 1 ? 's' : '' }}
        </span>

        @if (lastPage() > 1) {
          <div class="ui-pag__controls">
            <button
              type="button"
              class="ui-pag__btn"
              [disabled]="page() <= 1"
              (click)="pageChange.emit(page() - 1)"
              aria-label="Page précédente"
            >
              <ui-icon name="chevron-left" [size]="15" />
            </button>

            @for (token of pages(); track $index) {
              @if (token === '...') {
                <span class="ui-pag__dots" aria-hidden="true">…</span>
              } @else {
                <button
                  type="button"
                  class="ui-pag__btn adm-tabular"
                  [class.is-active]="token === page()"
                  [attr.aria-current]="token === page() ? 'page' : null"
                  (click)="pageChange.emit(token)"
                >
                  {{ token }}
                </button>
              }
            }

            <button
              type="button"
              class="ui-pag__btn"
              [disabled]="page() >= lastPage()"
              (click)="pageChange.emit(page() + 1)"
              aria-label="Page suivante"
            >
              <ui-icon name="chevron-right" [size]="15" />
            </button>
          </div>
        }
      </nav>
    }
  `,
})
export class UiPagination {
  readonly page = input.required<number>();
  readonly lastPage = input.required<number>();
  readonly total = input(0);
  readonly pageChange = output<number>();

  protected readonly pages = computed<(number | '...')[]>(() => {
    const current = this.page();
    const last = this.lastPage();
    if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);

    const out: (number | '...')[] = [1];
    if (current > 3) out.push('...');
    const start = Math.max(2, current - 1);
    const end = Math.min(last - 1, current + 1);
    for (let i = start; i <= end; i++) out.push(i);
    if (current < last - 2) out.push('...');
    out.push(last);
    return out;
  });
}
