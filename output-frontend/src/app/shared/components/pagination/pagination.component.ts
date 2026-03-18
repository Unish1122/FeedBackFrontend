import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col sm:flex-row items-center justify-between gap-3 py-4">
      <p class="text-sm text-gray-400">
        Showing <span class="font-semibold text-gray-600">{{ from }}–{{ to }}</span>
        of <span class="font-semibold text-gray-600">{{ totalCount }}</span> results
      </p>
      <div class="flex items-center gap-1">
        <button class="btn-secondary btn-sm gap-1" [disabled]="!hasPrevious"
          (click)="pageChange.emit(pageNumber - 1)">
          ← Prev
        </button>

        @for (p of pages; track p) {
          <button
            class="w-9 h-9 rounded-lg text-sm font-medium transition-all duration-150"
            [class]="p === pageNumber
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100'"
            (click)="pageChange.emit(p)">
            {{ p }}
          </button>
        }

        <button class="btn-secondary btn-sm gap-1" [disabled]="!hasNext"
          (click)="pageChange.emit(pageNumber + 1)">
          Next →
        </button>
      </div>
    </div>
  `
})
export class PaginationComponent {
  @Input() pageNumber = 1;
  @Input() pageSize   = 10;
  @Input() totalCount = 0;
  @Input() totalPages = 1;
  @Input() hasPrevious = false;
  @Input() hasNext     = false;
  @Output() pageChange = new EventEmitter<number>();

  get from() { return Math.min((this.pageNumber - 1) * this.pageSize + 1, this.totalCount); }
  get to()   { return Math.min(this.pageNumber * this.pageSize, this.totalCount); }
  get pages(): number[] {
    const s = Math.max(1, this.pageNumber - 2);
    const e = Math.min(this.totalPages, this.pageNumber + 2);
    const r: number[] = [];
    for (let i = s; i <= e; i++) r.push(i);
    return r;
  }
}
