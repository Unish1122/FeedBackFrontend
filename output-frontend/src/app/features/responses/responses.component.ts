import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ResponseService } from '../../core/services/response.service';
import { QuestionService } from '../../core/services/question.service';
import { ExportService }   from '../../core/services/export.service';

import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ResponseListDto } from '../../shared/models/response.model';
import { PaginatedResult } from '../../shared/models/common.model';

@Component({
  selector: 'app-responses',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, EmptyStateComponent],
  template: `
<div class="fade-in space-y-6">
  <div class="page-header">
    <div>
      <h1 class="page-title">Responses</h1>
      <p class="page-subtitle">{{ result()?.totalCount ?? 0 }} total · Survey #{{ sid }}</p>
    </div>
    <div class="flex gap-2">
      <button (click)="csv()" class="btn-secondary btn-sm" [disabled]="!result()?.totalCount">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        Export CSV
      </button>
      <a [routerLink]="['/surveys', sid, 'analytics']" class="btn-primary btn-sm">📊 Analytics</a>
      <a [routerLink]="['/surveys', sid]" class="btn-ghost btn-sm">← Back</a>
    </div>
  </div>

  <div class="bg-white rounded-2xl border border-gray-100 shadow-sm">
    @if (loading()) {
      <!-- Skeleton -->
      <div class="divide-y divide-gray-50">
        @for (i of [1,2,3]; track i) {
          <div class="p-6 space-y-3">
            <div class="flex items-center gap-3">
              <div class="skeleton w-9 h-9 rounded-full"></div>
              <div class="space-y-1.5">
                <div class="skeleton h-3.5 w-28 rounded"></div>
                <div class="skeleton h-3 w-20 rounded"></div>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-3">
              @for (j of [1,2,3]; track j) {
                <div class="skeleton h-16 rounded-xl"></div>
              }
            </div>
          </div>
        }
      </div>

    } @else if (error()) {
      <div class="p-12 text-center">
        <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg class="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <p class="font-semibold text-gray-700">{{ error() }}</p>
        <button (click)="load()" class="btn-primary mt-4">Try again</button>
      </div>

    } @else if (!result()?.items?.length) {
      <app-empty-state icon="📭" title="No responses yet"
        desc="Responses will appear here once people complete the survey." />

    } @else {
      <div class="divide-y divide-gray-50">
        @for (r of result()!.items; track r.id) {
          <div class="p-6 hover:bg-gray-50/60 transition-colors">

            <!-- Response header -->
            <div class="flex items-start justify-between gap-4 mb-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <span class="text-indigo-700 font-bold text-sm">
                    {{ r.username ? r.username[0].toUpperCase() : '?' }}
                  </span>
                </div>
                <div>
                  <p class="font-semibold text-gray-900">{{ r.username ?? 'Anonymous' }}</p>
                  <p class="text-xs text-gray-400">
                    Response #{{ r.id }}
                    · v{{ r.versionNumber }}
                  </p>
                </div>
              </div>
              <time class="text-xs text-gray-400 flex-shrink-0 mt-1">
                {{ r.submittedAt | date:'MMM d, y · HH:mm' }}
              </time>
            </div>

            <!-- Answers grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              @for (a of r.answers; track a.questionId) {
                <div class="bg-gray-50 border border-gray-100 rounded-xl p-3">
                  <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 truncate"
                     [title]="a.questionText">
                    {{ a.questionText }}
                  </p>

                  <!-- Rating -->
                  @if (a.ratingValue != null) {
                    <div class="flex items-center gap-1.5">
                      <div class="flex">
                        @for (s of [1,2,3,4,5]; track s) {
                          <span class="text-base leading-none"
                            [class]="s <= a.ratingValue! ? 'text-amber-400' : 'text-gray-200'">★</span>
                        }
                      </div>
                      <span class="text-xs font-bold text-gray-600">{{ a.ratingValue }}/5</span>
                    </div>

                  <!-- Single choice -->
                  } @else if (a.selectedOptionText) {
                    <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold
                                 bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {{ a.selectedOptionText }}
                    </span>

                  <!-- Multi-select — resolve IDs to text via optionMap -->
                  } @else if (a.selectedOptionIds ?? [].length) {
                    <div class="flex flex-wrap gap-1">
                      @for (oid of a.selectedOptionIds ?? []; track oid) {
                        <span class="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold
                                     bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {{ optionLabel(a.questionId, oid) }}
                        </span>
                      }
                    </div>

                  <!-- Text -->
                  } @else if (a.textValue) {
                    <p class="text-sm text-gray-800 line-clamp-3 leading-relaxed">{{ a.textValue }}</p>

                  <!-- No answer -->
                  } @else {
                    <p class="text-xs text-gray-300 italic">—</p>
                  }
                </div>
              }
            </div>
          </div>
        }
      </div>

      <!-- Pagination -->
      <div class="px-5 border-t border-gray-100">
        <app-pagination
          [pageNumber]="result()!.pageNumber"
          [pageSize]="result()!.pageSize"
          [totalCount]="result()!.totalCount"
          [totalPages]="result()!.totalPages"
          [hasPrevious]="result()!.hasPrevious"
          [hasNext]="result()!.hasNext"
          (pageChange)="onPage($event)" />
      </div>
    }
  </div>
</div>
  `
})
export class ResponsesComponent implements OnInit {
  private rsvc  = inject(ResponseService);
  private qsvc  = inject(QuestionService);
  private exp   = inject(ExportService);
  private route = inject(ActivatedRoute);

  sid     = 0;
  loading = signal(true);
  error   = signal<string|null>(null);
  result  = signal<PaginatedResult<ResponseListDto>|null>(null);
  page    = signal(1);

  // Map of questionId → Map<optionId, optionText>
  // Built once on load — used to resolve multi-select option IDs to human-readable labels
  private optionMap = new Map<number, Map<number, string>>();

  ngOnInit() {
    this.sid = +this.route.snapshot.paramMap.get('id')!;
    // Load questions first to build the option map, then load responses
    this.qsvc.getAll(this.sid).subscribe({
      next: questions => {
        // Build optionMap: questionId → (optionId → optionText)
        questions.forEach(q => {
          const map = new Map<number, string>();
          (q.options ?? []).forEach(o => map.set(o.id, o.text));
          this.optionMap.set(q.id, map);
        });
        this.load();
      },
      error: () => {
        // Even if questions fail, still load responses — labels will fall back to "Option {id}"
        this.load();
      }
    });
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.rsvc.getAll(this.sid, { pageNumber: this.page(), pageSize: 10 }).subscribe({
      next: r  => { this.result.set(r); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load responses.');
      }
    });
  }

  // Resolve a multi-select option ID to its text label.
  // Falls back to "Option {id}" if the map is not loaded or ID not found.
  optionLabel(questionId: number, optionId: number): string {
    return this.optionMap.get(questionId)?.get(optionId) ?? `Option ${optionId}`;
  }

  onPage(p: number) { this.page.set(p); this.load(); }

  csv() {
    this.exp.exportCsv(this.sid).subscribe({
      next: b  => this.exp.download(b, `responses_${this.sid}.csv`),
      error: () => {}
    });
  }
}
