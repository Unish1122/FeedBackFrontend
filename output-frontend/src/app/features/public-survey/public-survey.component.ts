import { Component, inject, OnInit, OnDestroy, signal, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { SurveyService }   from '../../core/services/survey.service';
import { ResponseService } from '../../core/services/response.service';
import { ToastService }    from '../../core/services/toast.service';
import { PublicSurveyDto } from '../../shared/models/survey.model';

type ErrorState = 'not-found' | 'expired' | 'not-started' | 'closed' | 'no-questions' | 'not-published' | 'server-error' | null;

const ERROR_CONFIGS: Record<NonNullable<ErrorState>, { icon: string; title: string; desc: string; color: string }> = {
  'expired':       { icon: '⏰', title: 'Survey has ended',        desc: 'The submission deadline for this survey has passed.',               color: 'text-amber-500' },
  'not-started':   { icon: '🗓️', title: 'Not open yet',           desc: 'This survey hasn\'t started yet. Please check back later.',          color: 'text-blue-500' },
  'closed':        { icon: '🔒', title: 'Survey is closed',        desc: 'This survey is no longer accepting responses.',                      color: 'text-red-500' },
  'no-questions':  { icon: '📝', title: 'No questions yet',        desc: 'This survey has been published but no questions have been added.',   color: 'text-gray-400' },
  'not-published': { icon: '🚧', title: 'Not available',           desc: 'This survey hasn\'t been published yet.',                            color: 'text-gray-400' },
  'not-found':     { icon: '🔍', title: 'Survey not found',        desc: 'This link is invalid or the survey has been removed.',               color: 'text-gray-400' },
  'server-error':  { icon: '⚠️', title: 'Something went wrong',   desc: 'We couldn\'t load this survey. Please try again.',                   color: 'text-red-400' },
};

@Component({
  selector: 'app-public-survey',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="min-h-screen bg-gradient-to-b from-indigo-50/60 to-gray-50 py-10 px-4">
  <div class="max-w-2xl mx-auto">

    <!-- ── Loading ── -->
    @if (loading()) {
      <div class="space-y-4">
        <!-- Skeleton header -->
        <div class="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div class="skeleton h-6 w-2/3 mb-3 rounded-lg"></div>
          <div class="skeleton h-4 w-1/2 rounded-lg"></div>
          <div class="flex gap-2 mt-4">
            <div class="skeleton h-5 w-16 rounded-full"></div>
            <div class="skeleton h-5 w-20 rounded-full"></div>
          </div>
        </div>
        @for (i of [1,2,3]; track i) {
          <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div class="skeleton h-4 w-3/4 mb-4 rounded-lg"></div>
            <div class="space-y-2.5">
              <div class="skeleton h-10 w-full rounded-xl"></div>
              <div class="skeleton h-10 w-full rounded-xl"></div>
            </div>
          </div>
        }
      </div>
    }

    <!-- ── Success ── -->
    @else if (submitted()) {
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center fade-in">
        <div class="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <svg class="w-9 h-9 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900">Response submitted!</h2>
        <p class="text-gray-500 mt-2 text-sm leading-relaxed">
          Thank you for completing this survey.<br>Your response has been recorded.
        </p>
      </div>
    }

    <!-- ── Error state ── -->
    @else if (errorState()) {
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center fade-in">
        <div class="text-5xl mb-5">{{ errConfig()!.icon }}</div>
        <h2 class="text-xl font-bold text-gray-900">{{ errConfig()!.title }}</h2>
        <p class="text-gray-400 text-sm mt-2 max-w-xs mx-auto leading-relaxed">{{ errConfig()!.desc }}</p>
        @if (errorState() === 'server-error') {
          <button (click)="retry()" class="mt-6 inline-flex items-center gap-2 btn-secondary">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Try again
          </button>
        }
      </div>
    }

    <!-- ── Survey form ── -->
    @else if (survey()) {
      <div class="fade-in">

        <!-- Survey header card -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          <div class="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600"></div>
          <div class="p-8">
            <h1 class="text-2xl font-bold text-gray-900 leading-tight">{{ survey()!.title }}</h1>
            @if (survey()!.description) {
              <p class="text-gray-500 mt-2 leading-relaxed">{{ survey()!.description }}</p>
            }
            <div class="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
              <span class="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ survey()!.questions.length }} question{{ survey()!.questions.length !== 1 ? 's' : '' }}
              </span>
              <!-- Progress bar -->
              <div class="flex-1">
                <div class="progress-bar">
                  <div class="progress-fill" [style.width]="progressPct() + '%'"></div>
                </div>
              </div>
              <span class="text-xs text-gray-400 font-medium tabular-nums">{{ answeredCount() }}/{{ survey()!.questions.length }}</span>
            </div>
          </div>
        </div>

        <!-- Questions -->
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="space-y-3">
            @for (q of survey()!.questions; track q.id; let i = $index) {
              <div #questionCard class="bg-white rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden"
                [class]="bad('q'+q.id) ? 'border-red-300 shadow-red-50' : 'border-gray-100'">

                <!-- Question number + text -->
                <div class="px-6 pt-6 pb-4">
                  <div class="flex items-start gap-3">
                    <span class="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {{ i + 1 }}
                    </span>
                    <div class="flex-1 min-w-0">
                      <p class="font-semibold text-gray-900 leading-snug">
                        {{ q.text }}
                        @if (q.isRequired) { <span class="text-red-500 ml-0.5">*</span> }
                      </p>
                      <p class="text-xs text-gray-400 mt-1">{{ typeLabel(q.type) }}</p>
                    </div>
                  </div>
                </div>

                <!-- Answer input -->
                <div class="px-6 pb-6">

                  @if (q.type === 'ShortText') {
                    <input [formControlName]="'q'+q.id" type="text"
                      class="form-input" placeholder="Type your answer here…" />

                  } @else if (q.type === 'LongText') {
                    <textarea [formControlName]="'q'+q.id" rows="4"
                      class="form-textarea" placeholder="Type your answer here…"></textarea>

                  } @else if (q.type === 'RatingScale') {
                    <div class="space-y-3">
                      <div class="flex items-center gap-1 sm:gap-2">
                        @for (s of [1,2,3,4,5]; track s) {
                          <label class="flex-1 cursor-pointer">
                            <input type="radio" [formControlName]="'q'+q.id" [value]="s" class="sr-only" />
                            <div class="flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all duration-150"
                              [class]="ratingVal(q.id) === s
                                ? 'border-indigo-500 bg-indigo-50'
                                : ratingVal(q.id) > s
                                  ? 'border-indigo-200 bg-indigo-50/50'
                                  : 'border-gray-200 bg-gray-50 hover:border-indigo-300 hover:bg-indigo-50/30'">
                              <span class="text-xl sm:text-2xl select-none transition-all"
                                [class]="ratingVal(q.id) >= s ? 'text-amber-400' : 'text-gray-300'">★</span>
                              <span class="text-[10px] font-medium"
                                [class]="ratingVal(q.id) === s ? 'text-indigo-600' : 'text-gray-400'">{{ s }}</span>
                            </div>
                          </label>
                        }
                      </div>
                      <div class="flex justify-between text-xs text-gray-400 px-0.5">
                        <span>Poor</span>
                        @if (ratingVal(q.id)) {
                          <span class="font-semibold text-indigo-600">{{ ratingVal(q.id) }}/5 selected</span>
                        }
                        <span>Excellent</span>
                      </div>
                    </div>

                  } @else if (q.type === 'SingleChoice') {
                    <div class="space-y-2">
                      @for (o of q.options; track o.id) {
                        <label class="survey-option"
                          [class]="singleVal(q.id) === o.id ? 'survey-option-selected' : 'survey-option-idle'">
                          <div class="w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all"
                            [class]="singleVal(q.id) === o.id ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'">
                            @if (singleVal(q.id) === o.id) {
                              <div class="w-2 h-2 rounded-full bg-white"></div>
                            }
                          </div>
                          <input type="radio" [formControlName]="'q'+q.id" [value]="o.id" class="sr-only" />
                          <span class="text-sm font-medium text-gray-800">{{ o.text }}</span>
                        </label>
                      }
                    </div>

                  } @else if (q.type === 'MultipleChoice') {
                    <div class="space-y-2">
                      @for (o of q.options; track o.id) {
                        <label class="survey-option"
                          [class]="multiHas(q.id, o.id) ? 'survey-option-selected' : 'survey-option-idle'">
                          <div class="w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all"
                            [class]="multiHas(q.id, o.id) ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'">
                            @if (multiHas(q.id, o.id)) {
                              <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                              </svg>
                            }
                          </div>
                          <input type="checkbox" [checked]="multiHas(q.id, o.id)"
                            (change)="toggleMulti(q.id, o.id, $event)" class="sr-only" />
                          <span class="text-sm font-medium text-gray-800">{{ o.text }}</span>
                        </label>
                      }
                    </div>
                  }

                  @if (bad('q' + q.id)) {
                    <p class="flex items-center gap-1.5 text-red-500 text-xs mt-2.5 font-medium">
                      <svg class="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                      </svg>
                      This question is required
                    </p>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Sticky submit bar -->
          <div class="sticky bottom-4 mt-4">
            <div class="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 flex items-center justify-between gap-4">
              <div class="text-xs text-gray-400">
                <span class="font-semibold text-gray-600">{{ answeredCount() }}</span> of
                <span class="font-semibold text-gray-600">{{ survey()!.questions.length }}</span> answered
                @if (requiredUnanswered() > 0) {
                  · <span class="text-red-500 font-medium">{{ requiredUnanswered() }} required</span>
                }
              </div>
              <button type="submit" class="btn-primary btn-lg"
                [disabled]="submitting()"
                [class]="submitting() ? 'opacity-70' : ''">
                @if (submitting()) {
                  <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  Submitting…
                } @else {
                  Submit Response
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                  </svg>
                }
              </button>
            </div>
          </div>
        </form>
      </div>
    }
  </div>
</div>
  `
})
export class PublicSurveyComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private svc   = inject(SurveyService);
  private rsvc  = inject(ResponseService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  loading    = signal(true);
  submitting = signal(false);
  submitted  = signal(false);
  errorState = signal<ErrorState>(null);
  survey     = signal<PublicSurveyDto|null>(null);
  form!: FormGroup;
  private multi = new Map<number, Set<number>>();
  private token = '';

  errConfig() {
    const s = this.errorState();
    return s ? ERROR_CONFIGS[s] : null;
  }

  progressPct(): number {
    const total = (this.survey()?.questions ?? []).length;
    if (!total) return 0;
    return Math.round((this.answeredCount() / total) * 100);
  }

  answeredCount(): number {
    if (!this.form || !this.survey()) return 0;
    return (this.survey()!.questions ?? []).filter(q => {
      if (q.type === 'MultipleChoice') return (this.multi.get(q.id)?.size ?? 0) > 0;
      const v = this.form.get('q' + q.id)?.value;
      return v !== null && v !== '' && v !== undefined;
    }).length;
  }

  requiredUnanswered(): number {
    if (!this.form || !this.survey()) return 0;
    return (this.survey()!.questions ?? []).filter(q => {
      if (!q.isRequired) return false;
      if (q.type === 'MultipleChoice') return (this.multi.get(q.id)?.size ?? 0) === 0;
      const v = this.form.get('q' + q.id)?.value;
      return v === null || v === '' || v === undefined;
    }).length;
  }

  ngOnInit() {
    this.token = this.route.snapshot.paramMap.get('token') ?? '';
    if (!this.token) {
      this.errorState.set('not-found');
      this.loading.set(false);
      return;
    }
    this.fetchSurvey();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchSurvey() {
    this.loading.set(true);
    this.errorState.set(null);
    this.svc.getByToken(this.token)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: s => {
          this.survey.set(s);
          this.buildForm(s);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          if (err.status === 404) {
            this.errorState.set('not-found');
          } else if (err.status === 400) {
            const code = err.error?.message ?? '';
            if      (code === 'SURVEY_EXPIRED')       this.errorState.set('expired');
            else if (code === 'SURVEY_NOT_STARTED')   this.errorState.set('not-started');
            else if (code === 'SURVEY_CLOSED')        this.errorState.set('closed');
            else if (code === 'SURVEY_NO_QUESTIONS')  this.errorState.set('no-questions');
            else if (code === 'SURVEY_NOT_PUBLISHED') this.errorState.set('not-published');
            else                                      this.errorState.set('server-error');
          } else {
            this.errorState.set('server-error');
          }
        }
      });
  }

  retry() { this.fetchSurvey(); }

  buildForm(s: PublicSurveyDto) {
    const g: Record<string, any> = {};
    (s.questions ?? []).forEach(q => {
      g['q' + q.id] = [null, q.isRequired ? Validators.required : null];
      if (q.type === 'MultipleChoice') this.multi.set(q.id, new Set());
    });
    this.form = this.fb.group(g);
    // Update progress bar reactively
    this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {});
  }

  ratingVal(qid: number)  { return this.form?.get('q' + qid)?.value ?? 0; }
  singleVal(qid: number)  { return this.form?.get('q' + qid)?.value ?? null; }
  multiHas(qid: number, oid: number) { return this.multi.get(qid)?.has(oid) ?? false; }

  toggleMulti(qid: number, oid: number, e: Event) {
    const set = this.multi.get(qid) ?? new Set<number>();
    (e.target as HTMLInputElement).checked ? set.add(oid) : set.delete(oid);
    this.multi.set(qid, set);
    // Trigger change detection for progress bar
    this.form.updateValueAndValidity();
  }

  bad(f: string) {
    const c = this.form?.get(f);
    return c?.invalid && c.touched;
  }

  typeLabel(t: string): string {
    return ({
      ShortText:      'Short text answer',
      LongText:       'Long text answer',
      SingleChoice:   'Select one option',
      MultipleChoice: 'Select all that apply',
      RatingScale:    'Rate on a scale of 1–5',
    })[t as keyof object] ?? t;
  }

  submit() {
    if (!this.form) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.toast.warning('Please answer all required questions before submitting.');
      // Scroll to first invalid field
      setTimeout(() => {
        const el = document.querySelector('.border-red-300');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      return;
    }

    const s = this.survey();
    if (!s) return;

    const answers = (s.questions ?? []).map(q => {
      const v = this.form.get('q' + q.id)?.value;
      if (q.type === 'ShortText' || q.type === 'LongText') return { questionId: q.id, textValue: v ?? null };
      if (q.type === 'RatingScale')                        return { questionId: q.id, ratingValue: v ?? null };
      if (q.type === 'SingleChoice')                       return { questionId: q.id, selectedOptionId: v ?? null };
      return { questionId: q.id, selectedOptionIds: [...(this.multi.get(q.id) ?? [])] };
    });

    this.submitting.set(true);
    this.rsvc.submit(this.token, { surveyVersionId: s.versionId, answers })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.submitted.set(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          if (err.status === 409) {
            this.toast.error('You\'ve already submitted a response for this survey.');
          } else if (err.status === 403) {
            this.toast.error('This survey requires you to be logged in.');
          } else if (err.status === 400) {
            this.toast.error(err.error?.message ?? 'Submission failed. Please check your answers.');
          } else {
            this.toast.error('Failed to submit. Please try again.');
          }
        }
      });
  }
}
