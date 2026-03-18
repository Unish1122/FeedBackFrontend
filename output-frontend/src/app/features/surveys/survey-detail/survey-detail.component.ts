import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SurveyService }   from '../../../core/services/survey.service';
import { QuestionService } from '../../../core/services/question.service';
import { ExportService }   from '../../../core/services/export.service';
import { ToastService }    from '../../../core/services/toast.service';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { SurveyResponseDto } from '../../../shared/models/survey.model';
import { QuestionResponseDto, QuestionTypeName } from '../../../shared/models/question.model';

// All question types the backend supports
const ALL_TYPES: { value: QuestionTypeName | ''; label: string; icon: string }[] = [
  { value: '',               label: 'All types',      icon: '📋' },
  { value: 'ShortText',      label: 'Short Text',     icon: '📝' },
  { value: 'LongText',       label: 'Long Text',      icon: '📄' },
  { value: 'SingleChoice',   label: 'Single Choice',  icon: '🔘' },
  { value: 'MultipleChoice', label: 'Multiple Choice',icon: '☑️' },
  { value: 'RatingScale',    label: 'Rating Scale',   icon: '⭐' },
];

@Component({
  selector: 'app-survey-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, SpinnerComponent, StatusBadgeComponent],
  template: `
<div class="fade-in space-y-6">

  <!-- Page header -->
  <div class="flex items-center justify-between gap-4">
    <div class="flex items-center gap-3 min-w-0">
      <a routerLink="/surveys"
        class="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400
               hover:text-gray-700 hover:bg-gray-100 transition-all">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </a>
      <div class="min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h1 class="page-title truncate">{{ survey()?.title ?? 'Survey Detail' }}</h1>
          @if (survey()) {
            <app-status-badge [status]="survey()!.status" />
          }
        </div>
        <p class="page-subtitle">Survey #{{ sid }}</p>
      </div>
    </div>

    <!-- Actions -->
    @if (survey()) {
      <div class="flex items-center gap-2 flex-shrink-0">
        <a [routerLink]="['/surveys', sid, 'analytics']" class="btn-secondary btn-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
          </svg>
          Analytics
        </a>
        <a [routerLink]="['/surveys', sid, 'responses']" class="btn-secondary btn-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          Responses
        </a>
        <a [routerLink]="['/surveys', sid, 'edit']" class="btn-primary btn-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
          </svg>
          Edit Survey
        </a>
      </div>
    }
  </div>

  @if (loadingSurvey()) {
    <app-spinner [show]="true" label="Loading survey…" />
  } @else if (surveyError()) {
    <div class="card p-12 text-center">
      <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
        <svg class="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
      <p class="font-semibold text-gray-700">{{ surveyError() }}</p>
      <button (click)="loadSurvey()" class="btn-primary mt-4">Try again</button>
    </div>
  } @else if (survey()) {

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

      <!-- Left col: survey info -->
      <div class="lg:col-span-1 space-y-4">

        <!-- Info card -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div class="h-1 w-full"
            [class]="survey()!.status === 'Active' ? 'bg-emerald-500'
                   : survey()!.status === 'Draft'  ? 'bg-gray-300'
                   : 'bg-red-400'">
          </div>
          <div class="p-5 space-y-4">

            @if (survey()!.description) {
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Description</p>
                <p class="text-sm text-gray-700 leading-relaxed">{{ survey()!.description }}</p>
              </div>
            }

            <div class="space-y-3">
              <!-- Status -->
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-400 font-medium">Status</span>
                <app-status-badge [status]="survey()!.status" />
              </div>

              <!-- Version -->
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-400 font-medium">Version</span>
                <span class="text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full">
                  v{{ survey()!.currentVersion }}
                </span>
              </div>

              <!-- Anonymous -->
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-400 font-medium">Anonymous responses</span>
                <span class="text-xs font-semibold"
                  [class]="survey()!.allowAnonymous ? 'text-emerald-600' : 'text-gray-500'">
                  {{ survey()!.allowAnonymous ? 'Allowed' : 'Login required' }}
                </span>
              </div>

              <!-- Start date -->
              @if (survey()!.startDate) {
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-400 font-medium">Opens</span>
                  <span class="text-xs font-medium text-gray-700">
                    {{ survey()!.startDate | date:'MMM d, y · HH:mm' }}
                  </span>
                </div>
              }

              <!-- End date -->
              @if (survey()!.endDate) {
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-400 font-medium">Closes</span>
                  <span class="text-xs font-medium"
                    [class]="isExpired() ? 'text-red-500' : 'text-gray-700'">
                    {{ survey()!.endDate | date:'MMM d, y · HH:mm' }}
                    @if (isExpired()) { <span class="ml-1">(expired)</span> }
                  </span>
                </div>
              }

              <!-- Creator -->
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-400 font-medium">Created by</span>
                <span class="text-xs font-medium text-gray-700">{{ survey()!.creatorName }}</span>
              </div>

              <!-- Dates -->
              <div class="pt-2 border-t border-gray-100 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-400">Created</span>
                  <span class="text-xs text-gray-500">{{ survey()!.createdAt | date:'MMM d, y' }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-gray-400">Last updated</span>
                  <span class="text-xs text-gray-500">{{ survey()!.updatedAt | date:'MMM d, y' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Public link card (Active only) -->
        @if (survey()!.status === 'Active') {
          <div class="bg-indigo-50 rounded-2xl border border-indigo-100 p-4">
            <p class="text-xs font-semibold text-indigo-700 mb-2">🔗 Public Survey Link</p>
            <div class="bg-white rounded-xl border border-indigo-100 px-3 py-2 mb-3">
              <p class="text-xs font-mono text-indigo-600 break-all">
                {{ publicUrl() }}
              </p>
            </div>
            <div class="flex gap-2">
              <button (click)="copyLink()" class="flex-1 btn-indigo-soft btn-sm text-xs">
                📋 Copy link
              </button>
              <a [href]="publicUrl()" target="_blank" rel="noopener noreferrer"
                class="flex-1 btn-primary btn-sm text-xs text-center">
                Open ↗
              </a>
            </div>
          </div>
        }

      </div>

      <!-- Right col: questions -->
      <div class="lg:col-span-2 space-y-4">

        <!-- Questions header + type filter -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div class="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <div>
              <h2 class="font-semibold text-gray-900">Questions</h2>
              <p class="text-xs text-gray-400 mt-0.5">
                @if (activeFilter()) {
                  Showing {{ filteredQuestions().length }} of {{ allQuestions().length }} questions
                } @else {
                  {{ allQuestions().length }} question{{ allQuestions().length !== 1 ? 's' : '' }} total
                }
              </p>
            </div>

            <!-- Type filter pills -->
            <div class="flex items-center gap-1.5 flex-wrap justify-end">
              @for (t of questionTypes; track t.value) {
                <!-- Only show types that exist in this survey (or All) -->
                @if (t.value === '' || typeCount(t.value) > 0) {
                  <button
                    (click)="setFilter(t.value)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150"
                    [class]="activeFilter() === t.value
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
                    {{ t.icon }}
                    <span>{{ t.value === '' ? 'All' : t.label }}</span>
                    @if (t.value !== '') {
                      <span class="opacity-60">({{ typeCount(t.value) }})</span>
                    }
                  </button>
                }
              }
            </div>
          </div>

          <!-- Questions list -->
          @if (loadingQuestions()) {
            <div class="p-8">
              <app-spinner [show]="true" label="Loading questions…" />
            </div>
          } @else if (questionsError()) {
            <div class="p-8 text-center">
              <p class="text-sm text-gray-500">{{ questionsError() }}</p>
              <button (click)="loadQuestions()" class="btn-secondary btn-sm mt-3">Retry</button>
            </div>
          } @else if (!filteredQuestions().length) {
            <div class="p-12 text-center">
              <div class="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3 text-xl">
                {{ activeFilterIcon() }}
              </div>
              @if (activeFilter()) {
                <p class="text-sm font-medium text-gray-600">No {{ activeFilter() }} questions</p>
                <p class="text-xs text-gray-400 mt-1">This survey has no questions of this type</p>
                <button (click)="setFilter('')" class="btn-secondary btn-sm mt-3">Show all questions</button>
              } @else {
                <p class="text-sm font-medium text-gray-600">No questions yet</p>
                <p class="text-xs text-gray-400 mt-1">Go to Edit to add questions</p>
                <a [routerLink]="['/surveys', sid, 'edit']" class="btn-primary btn-sm mt-3 inline-flex">
                  Add questions
                </a>
              }
            </div>
          } @else {
            <div class="divide-y divide-gray-50">
              @for (q of filteredQuestions(); track q.id; let i = $index) {
                <div class="px-5 py-4 hover:bg-gray-50/60 transition-colors">
                  <div class="flex items-start gap-3">
                    <!-- Number -->
                    <span class="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold
                                 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {{ i + 1 }}
                    </span>

                    <div class="flex-1 min-w-0">
                      <!-- Question text -->
                      <p class="text-sm font-medium text-gray-900 leading-snug">
                        {{ q.text }}
                        @if (q.isRequired) {
                          <span class="text-red-400 ml-1 text-xs">*required</span>
                        }
                      </p>

                      <!-- Type + options -->
                      <div class="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span class="inline-flex items-center gap-1 text-xs font-medium text-gray-500
                                     bg-gray-100 px-2 py-0.5 rounded-full">
                          {{ typeIcon(q.type) }} {{ q.type }}
                        </span>

                        @if (q.options.length) {
                          <div class="flex items-center gap-1 flex-wrap">
                            @for (o of q.options; track o.id) {
                              <span class="text-xs text-gray-500 bg-white border border-gray-200
                                           px-2 py-0.5 rounded-full">
                                {{ o.text }}
                              </span>
                            }
                          </div>
                        }
                      </div>
                    </div>

                    <!-- Order badge -->
                    <span class="text-xs text-gray-300 flex-shrink-0 mt-1">#{{ q.order }}</span>
                  </div>
                </div>
              }
            </div>
          }
        </div>

      </div>
    </div>
  }
</div>
  `
})
export class SurveyDetailComponent implements OnInit {
  private svc   = inject(SurveyService);
  private qsvc  = inject(QuestionService);
  private exp   = inject(ExportService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  sid = 0;

  // Survey state
  loadingSurvey = signal(true);
  surveyError   = signal<string|null>(null);
  survey        = signal<SurveyResponseDto|null>(null);

  // Questions state
  loadingQuestions = signal(true);
  questionsError   = signal<string|null>(null);
  allQuestions     = signal<QuestionResponseDto[]>([]);
  activeFilter     = signal<QuestionTypeName|''>('');

  readonly questionTypes = ALL_TYPES;

  // computed signals — reactive, efficient, safe in templates
  filteredQuestions = computed(() => {
    const f = this.activeFilter();
    if (!f) return this.allQuestions();
    return this.allQuestions().filter(q => q.type === f);
  });

  typeCount = (type: QuestionTypeName | ''): number => {
    if (!type) return this.allQuestions().length;
    return this.allQuestions().filter(q => q.type === type).length;
  };

  // Returns icon for the currently active filter — safe for template use (no arrow fn in template)
  activeFilterIcon(): string {
    const f = this.activeFilter();
    if (!f) return '❓';
    return this.questionTypes.find(t => t.value === f)?.icon ?? '❓';
  }

  setFilter(type: QuestionTypeName | '') {
    this.activeFilter.set(type);
  }

  typeIcon(type: string): string {
    return ({
      ShortText:      '📝',
      LongText:       '📄',
      SingleChoice:   '🔘',
      MultipleChoice: '☑️',
      RatingScale:    '⭐',
    })[type] ?? '❓';
  }

  publicUrl(): string {
    return `${window.location.origin}/survey/${this.survey()?.publicToken ?? ''}`;
  }

  isExpired(): boolean {
    const end = this.survey()?.endDate;
    if (!end) return false;
    return new Date(end) < new Date();
  }

  copyLink() {
    navigator.clipboard.writeText(this.publicUrl())
      .then(() => this.toast.success('Link copied!'))
      .catch(() => this.toast.error('Could not copy link.'));
  }

  ngOnInit() {
    this.sid = +this.route.snapshot.paramMap.get('id')!;
    this.loadSurvey();
    this.loadQuestions();
  }

  loadSurvey() {
    this.loadingSurvey.set(true);
    this.surveyError.set(null);
    this.svc.getById(this.sid).subscribe({
      next: s => { this.survey.set(s); this.loadingSurvey.set(false); },
      error: (err) => {
        this.loadingSurvey.set(false);
        this.surveyError.set(err?.error?.message ?? 'Failed to load survey.');
      }
    });
  }

  loadQuestions() {
    this.loadingQuestions.set(true);
    this.questionsError.set(null);
    // Load all questions — filtering is done client-side via the filter pills
    // The backend ?type= filter is also available but client-side is faster for small sets
    this.qsvc.getAll(this.sid).subscribe({
      next: qs => { this.allQuestions.set(qs); this.loadingQuestions.set(false); },
      error: (err) => {
        this.loadingQuestions.set(false);
        this.questionsError.set(err?.error?.message ?? 'Failed to load questions.');
      }
    });
  }

  csv() {
    this.exp.exportCsv(this.sid).subscribe({
      next: b  => this.exp.download(b, `survey_${this.sid}.csv`),
      error: () => this.toast.error('Export failed.')
    });
  }
}
