import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-skel-block {
      background: linear-gradient(
        90deg,
        var(--adm-surface-subtle) 25%,
        var(--adm-border) 50%,
        var(--adm-surface-subtle) 75%
      );
      background-size: 200% 100%;
      border-radius: var(--adm-radius-sm);
      animation: ui-shimmer 1.4s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .ui-skel-block {
        animation: none;
      }
    }

    @keyframes ui-shimmer {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    .ui-skel-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }

    .ui-skel-kpi {
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
      border-radius: var(--adm-radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ui-skel-table {
      display: flex;
      flex-direction: column;
    }

    .ui-skel-row {
      display: grid;
      grid-template-columns: 1fr 1.4fr 1fr 0.7fr;
      gap: 16px;
      padding: 14px 20px;
      border-bottom: 1px solid var(--adm-border);
      align-items: center;
    }

    .ui-skel-row:last-child {
      border-bottom: none;
    }

    .ui-skel-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ui-skel-card {
      background-color: var(--adm-surface);
      border: 1px solid var(--adm-border);
      border-radius: var(--adm-radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
  `,
  template: `
    <div aria-busy="true" aria-label="Chargement en cours">
      @switch (variant()) {
        @case ('kpi') {
          <div class="ui-skel-grid">
            @for (i of items(); track i) {
              <div class="ui-skel-kpi">
                <div class="ui-skel-block" style="height: 14px; width: 55%"></div>
                <div class="ui-skel-block" style="height: 28px; width: 42%"></div>
                <div class="ui-skel-block" style="height: 12px; width: 70%"></div>
              </div>
            }
          </div>
        }
        @case ('table') {
          <div class="ui-skel-table">
            @for (i of items(); track i) {
              <div class="ui-skel-row">
                <div class="ui-skel-block" style="height: 14px; width: 75%"></div>
                <div class="ui-skel-block" style="height: 14px; width: 90%"></div>
                <div class="ui-skel-block" style="height: 14px; width: 65%"></div>
                <div class="ui-skel-block" style="height: 22px; width: 80px; border-radius: 9999px"></div>
              </div>
            }
          </div>
        }
        @case ('form') {
          <div class="ui-skel-form">
            @for (i of items(); track i) {
              <div class="ui-skel-card">
                <div class="ui-skel-block" style="height: 18px; width: 32%"></div>
                <div class="ui-skel-block" style="height: 38px; width: 100%"></div>
                <div class="ui-skel-block" style="height: 38px; width: 100%"></div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class UiSkeleton {
  readonly variant = input<'kpi' | 'table' | 'form'>('table');
  readonly count = input(5);

  protected readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
