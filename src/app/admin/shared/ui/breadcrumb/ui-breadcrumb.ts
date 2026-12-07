import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIcon } from '../icon/ui-icon';

export interface BreadcrumbItem {
  label: string;
  link?: string | unknown[];
}

@Component({
  selector: 'ui-breadcrumb',
  imports: [RouterLink, UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .ui-bc {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 13px;
      color: var(--adm-text-muted);
    }

    .ui-bc__list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .ui-bc__item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .ui-bc__link {
      color: var(--adm-text-muted);
      text-decoration: none;
      border-radius: 4px;
      padding: 2px 4px;
      transition: color 0.15s ease, background-color 0.15s ease;
    }

    .ui-bc__link:hover {
      color: var(--adm-text);
      background-color: var(--adm-surface-hover);
    }

    .ui-bc__current {
      color: var(--adm-text);
      font-weight: 500;
    }

    .ui-bc__sep {
      color: var(--adm-text-subtle);
      display: inline-flex;
    }
  `,
  template: `
    <nav class="ui-bc" aria-label="Fil d'Ariane">
      <ol class="ui-bc__list">
        @for (item of items(); track item.label; let last = $last) {
          <li class="ui-bc__item">
            @if (!last && item.link) {
              <a [routerLink]="item.link" class="ui-bc__link">{{ item.label }}</a>
              <span class="ui-bc__sep" aria-hidden="true">
                <ui-icon name="chevron-right" [size]="14" />
              </span>
            } @else {
              <span class="ui-bc__current" [attr.aria-current]="last ? 'page' : null">{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class UiBreadcrumb {
  readonly items = input.required<BreadcrumbItem[]>();
}
