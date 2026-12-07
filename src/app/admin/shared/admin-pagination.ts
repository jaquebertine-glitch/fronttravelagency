import { Component, input, output } from '@angular/core';

@Component({
  selector: 'adm-pagination',
  template: `
    @if (lastPage() > 1) {
      <nav class="adm__pagination" aria-label="Pagination">
        <button type="button" class="adm__page-btn" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)" aria-label="Page précédente">
          <i class="ri-arrow-left-s-line"></i>
        </button>
        <span class="adm__page-info">Page {{ page() }} / {{ lastPage() }} · {{ total() }} résultat(s)</span>
        <button type="button" class="adm__page-btn" [disabled]="page() >= lastPage()" (click)="pageChange.emit(page() + 1)" aria-label="Page suivante">
          <i class="ri-arrow-right-s-line"></i>
        </button>
      </nav>
    }
  `,
})
export class AdminPagination {
  readonly page = input.required<number>();
  readonly lastPage = input.required<number>();
  readonly total = input(0);
  readonly pageChange = output<number>();
}
