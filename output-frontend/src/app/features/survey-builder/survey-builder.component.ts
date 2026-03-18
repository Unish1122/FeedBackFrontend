import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SurveyService }   from '../../core/services/survey.service';
import { QuestionService } from '../../core/services/question.service';
import { ToastService }    from '../../core/services/toast.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { QuestionResponseDto } from '../../shared/models/question.model';
import { SurveyListDto } from '../../shared/models/survey.model';

@Component({
  selector: 'app-survey-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SpinnerComponent, ConfirmModalComponent],
  template: `
<div class="fade-in max-w-3xl mx-auto space-y-6">
  <div class="page-header">
    <div>
      <h1 class="page-title">{{ isEdit ? 'Edit Survey' : 'New Survey' }}</h1>
      <p class="page-subtitle">{{ isEdit ? 'Update details and questions' : 'Create and configure your survey' }}</p>
    </div>
    <button (click)="goBack()" class="btn-secondary">← Back to Surveys</button>
  </div>

  <!-- Step 1: Survey Details -->
  <div class="card p-6">
    <div class="flex items-center gap-3 mb-5">
      <div class="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">1</div>
      <h2 class="font-semibold text-slate-900">Survey Details</h2>
      @if (isEdit) {
        <span class="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full ml-auto">Survey #{{ sid() }}</span>
      }
    </div>

    <form [formGroup]="sf" (ngSubmit)="saveSurvey()" class="space-y-5" novalidate>
      <div class="form-group">
        <label class="form-label">Title <span class="text-red-500">*</span></label>
        <input formControlName="title" type="text" class="form-input"
          placeholder="e.g. Customer Satisfaction Survey"
          [class.!border-red-400]="bad(sf, 'title')" />
        @if (bad(sf, 'title')) { <p class="form-error">⚠ Title is required</p> }
      </div>

      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea formControlName="description" rows="3" class="form-textarea"
          placeholder="Brief description shown to respondents (optional)…"></textarea>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label class="form-label">Start Date <span class="text-xs text-slate-400 font-normal">(optional)</span></label>
          <input formControlName="startDate" type="datetime-local" class="form-input" />
          <p class="text-xs text-slate-400 mt-1">Survey won't accept responses before this time</p>
        </div>
        <div class="form-group">
          <label class="form-label">End Date <span class="text-xs text-slate-400 font-normal">(optional)</span></label>
          <input formControlName="endDate" type="datetime-local" class="form-input" />
          <p class="text-xs text-slate-400 mt-1">Survey closes automatically after this time</p>
        </div>
      </div>

      <label class="flex items-center gap-2.5 cursor-pointer group">
        <input formControlName="allowAnonymous" type="checkbox"
          class="w-4 h-4 rounded border-slate-300 text-primary-600" />
        <div>
          <span class="text-sm font-medium text-slate-700">Allow anonymous responses</span>
          <p class="text-xs text-slate-400">Respondents won't need to log in to submit</p>
        </div>
      </label>

      <div class="flex items-center gap-3">
        <button type="submit" class="btn-primary" [disabled]="sf.invalid || savingS()">
          @if (savingS()) { <app-spinner [show]="true" size="sm" /> }
          {{ isEdit ? 'Update Details' : 'Save & Add Questions' }}
        </button>
        @if (isEdit) {
          <span class="text-xs text-slate-400">Changes are saved immediately</span>
        }
      </div>
    </form>
  </div>

  <!-- Step 2: Questions (only visible after survey is saved) -->
  @if (sid()) {
    <div class="card p-6">
      <div class="flex items-center justify-between mb-5">
        <div class="flex items-center gap-3">
          <div class="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">2</div>
          <h2 class="font-semibold text-slate-900">
            Questions
            <span class="text-slate-400 font-normal text-sm ml-1">({{ questions().length }})</span>
          </h2>
        </div>
        @if (!showQF()) {
          <div class="flex items-center gap-2">
            <button class="btn-primary btn-sm" (click)="openAdd()">＋ Add Question</button>
            <button class="btn-secondary btn-sm" (click)="toggleClonePanel()" title="Copy questions from another survey">
              📋 Clone from Survey
            </button>
          </div>
        }
      </div>

      @if (loadingQ()) {
        <app-spinner [show]="true" label="Loading questions…" />
      } @else {

        <!-- Existing questions list -->
        @if (questions().length) {
          <div class="space-y-3 mb-5">
            @for (q of questions(); track q.id; let i = $index) {
              <div class="rounded-xl border border-slate-200 p-4 bg-slate-50/50 hover:border-primary-200 transition-colors group">
                <div class="flex items-start gap-3">
                  <span class="w-6 h-6 rounded-md bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {{ i + 1 }}
                  </span>
                  <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap gap-2 mb-1">
                      <span class="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100">
                        {{ q.type }}
                      </span>
                      @if (q.isRequired) {
                        <span class="text-xs text-red-500 font-semibold">Required</span>
                      }
                    </div>
                    <p class="text-sm font-medium text-slate-900">{{ q.text }}</p>
                    @if (q.options.length) {
                      <div class="flex flex-wrap gap-1.5 mt-2">
                        @for (o of q.options; track o.id) {
                          <span class="text-xs bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                            {{ o.text }}
                          </span>
                        }
                      </div>
                    }
                  </div>
                  <div class="flex gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button (click)="openEdit(q)" class="btn-ghost btn-sm" title="Edit question">✏️</button>
                    <button (click)="askDelQ(q.id)" class="btn-danger btn-sm" title="Delete question">🗑</button>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else if (!showQF() && !showClone()) {
          <div class="text-center py-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl mb-5">
            <div class="text-3xl mb-2">❓</div>
            <p class="text-sm font-medium">No questions yet</p>
            <p class="text-xs mt-1">Click "Add Question" above to get started</p>
          </div>
        }

        <!-- Clone Questions Panel -->
        @if (showClone()) {
          <div class="border-2 border-amber-200 rounded-xl p-5 bg-amber-50/40 mb-4">
            <h3 class="font-semibold text-slate-900 mb-1">📋 Clone Questions from Another Survey</h3>
            <p class="text-xs text-slate-500 mb-4">
              Select a survey to copy all its questions into this survey. Target survey must be in Draft status.
            </p>

            @if (loadingSurveys()) {
              <app-spinner [show]="true" label="Loading surveys…" />
            } @else if (!otherSurveys().length) {
              <p class="text-sm text-slate-400 italic py-4 text-center">No other surveys available to clone from.</p>
            } @else {
              <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
                @for (s of otherSurveys(); track s.id) {
                  <div class="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 hover:border-amber-300 transition-colors">
                    <div class="flex-1 min-w-0 mr-3">
                      <p class="text-sm font-medium text-slate-800 truncate">{{ s.title }}</p>
                      <p class="text-xs text-slate-400">{{ s.responseCount }} responses · v{{ s.currentVersion }} ·
                        <span [class]="s.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'">{{ s.status }}</span>
                      </p>
                    </div>
                    <button class="btn-warning btn-sm flex-shrink-0"
                      [disabled]="cloningFrom() === s.id"
                      (click)="doClone(s.id)">
                      @if (cloningFrom() === s.id) { <app-spinner [show]="true" size="sm" /> }
                      @else { Clone }
                    </button>
                  </div>
                }
              </div>
            }

            <button class="btn-secondary btn-sm mt-4" (click)="showClone.set(false)">✕ Close</button>
          </div>
        }

        <!-- Add/Edit Question Form -->
        @if (showQF()) {
          <div class="border-2 border-primary-200 rounded-xl p-5 bg-indigo-50/30">
            <h3 class="font-semibold text-slate-900 mb-4">
              {{ editQId() ? '✏️ Edit Question' : '➕ New Question' }}
            </h3>
            <form [formGroup]="qf" class="space-y-4" novalidate>
              <div class="form-group">
                <label class="form-label">Question Text <span class="text-red-500">*</span></label>
                <textarea formControlName="text" rows="2" class="form-textarea"
                  placeholder="What would you like to ask?"
                  [class.!border-red-400]="bad(qf, 'text')"></textarea>
                @if (bad(qf, 'text')) { <p class="form-error">⚠ Question text is required</p> }
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                  <label class="form-label">Question Type <span class="text-red-500">*</span></label>
                  <select formControlName="type" class="form-select" (change)="onTypeChange()">
                    <option value="ShortText">📝 Short Text</option>
                    <option value="LongText">📄 Long Text</option>
                    <option value="SingleChoice">🔘 Single Choice</option>
                    <option value="MultipleChoice">☑️ Multiple Choice</option>
                    <option value="RatingScale">⭐ Rating Scale (1–5)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Display Order</label>
                  <input formControlName="order" type="number" min="0" class="form-input" />
                  <p class="text-xs text-slate-400 mt-1">Lower numbers appear first</p>
                </div>
              </div>

              <label class="flex items-center gap-2.5 cursor-pointer">
                <input formControlName="isRequired" type="checkbox"
                  class="w-4 h-4 rounded border-slate-300 text-primary-600" />
                <span class="text-sm font-medium text-slate-700">Required question (must be answered)</span>
              </label>

              <!-- Options for choice questions -->
              @if (needsOpts()) {
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <label class="form-label mb-0">Answer Options <span class="text-red-500">*</span></label>
                    <button type="button" class="btn-ghost btn-sm text-primary-600" (click)="addOpt()">
                      ＋ Add option
                    </button>
                  </div>
                  <div formArrayName="options" class="space-y-2">
                    @for (c of opts.controls; track $index) {
                      <div [formGroupName]="$index" class="flex items-center gap-2">
                        <span class="w-5 text-right text-sm text-slate-400">{{ $index + 1 }}.</span>
                        <input formControlName="text" type="text" class="form-input flex-1"
                          [placeholder]="'Option ' + ($index + 1)" />
                        <button type="button" (click)="rmOpt($index)"
                          class="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                          title="Remove option">✕</button>
                      </div>
                    }
                  </div>
                  @if (!opts.length) {
                    <p class="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200 mt-2">
                      ⚠ Add at least one answer option
                    </p>
                  }
                </div>
              }

              <div class="flex gap-3 pt-2 border-t border-slate-100">
                <button type="button" class="btn-primary"
                  [disabled]="qf.invalid || savingQ() || (needsOpts() && !opts.length)"
                  (click)="saveQ()">
                  @if (savingQ()) { <app-spinner [show]="true" size="sm" /> }
                  {{ editQId() ? 'Update Question' : 'Add Question' }}
                </button>
                <button type="button" class="btn-secondary" (click)="cancelQ()">Cancel</button>
              </div>
            </form>
          </div>
        }
      }
    </div>

    <!-- Status hint -->
    @if (questions().length > 0) {
      <div class="card p-4 bg-blue-50 border-blue-200">
        <p class="text-sm text-blue-700">
          <b>✅ Ready to publish!</b> Your survey has {{ questions().length }} question{{ questions().length !== 1 ? 's' : '' }}.
          Go to <a routerLink="/surveys" class="underline font-semibold">Surveys</a> and click
          <b>▶ Publish</b> to make it live.
        </p>
      </div>
    }
  }
</div>

<app-confirm-modal
  [visible]="qModal()"
  title="Delete Question"
  message="Permanently deletes this question and all answers collected for it."
  confirmLabel="Delete"
  (confirm)="doDelQ()"
  (cancel)="qModal.set(false)" />
  `
})
export class SurveyBuilderComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private svc    = inject(SurveyService);
  private qsvc   = inject(QuestionService);
  private toast  = inject(ToastService);
  private route  = inject(ActivatedRoute);
  private router = inject(Router);

  isEdit   = false;
  sid      = signal<number|null>(null);
  questions     = signal<QuestionResponseDto[]>([]);
  loadingQ      = signal(false);
  savingS       = signal(false);
  savingQ       = signal(false);
  showQF        = signal(false);
  editQId       = signal<number|null>(null);
  qModal        = signal(false);
  showClone     = signal(false);
  allSurveys    = signal<SurveyListDto[]>([]);
  loadingSurveys = signal(false);
  cloningFrom   = signal<number|null>(null);
  private delQId = 0;

  // Surveys to show in clone panel — excludes the current one
  otherSurveys() {
    return this.allSurveys().filter(s => s.id !== this.sid());
  }

  sf = this.fb.group({
    title:          ['', [Validators.required, Validators.maxLength(300)]],
    description:    ['', Validators.maxLength(2000)],
    startDate:      [null as string|null],
    endDate:        [null as string|null],
    allowAnonymous: [false]
  });

  qf = this.fb.group({
    text:       ['', Validators.required],
    type:       ['ShortText'],
    isRequired: [false],
    order:      [0],
    options:    this.fb.array([])
  });

  get opts(): FormArray { return this.qf.get('options') as FormArray; }

  needsOpts(): boolean {
    const t = this.qf.get('type')?.value;
    return t === 'SingleChoice' || t === 'MultipleChoice';
  }

  bad(form: FormGroup, field: string): boolean {
    const c = form.get(field);
    return !!(c?.invalid && c.touched);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.sid.set(+id);
      this.loadDetails(+id);
      this.loadQ(+id);
    }
  }

  goBack(): void { this.router.navigate(['/surveys']); }

  loadDetails(id: number): void {
    this.svc.getById(id).subscribe({
      next: s => {
        this.sf.patchValue({
          title:          s.title,
          description:    s.description,
          startDate:      s.startDate ? toLocalDatetimeInput(s.startDate as any) : null,
          endDate:        s.endDate   ? toLocalDatetimeInput(s.endDate as any)   : null,
          allowAnonymous: s.allowAnonymous
        });
      },
      error: () => this.toast.error('Failed to load survey details.')
    });
  }

  saveSurvey(): void {
    this.sf.markAllAsTouched();
    if (this.sf.invalid) return;
    this.savingS.set(true);
    const raw = this.sf.value as any;

    // datetime-local gives "2025-03-18T10:30" with no timezone — treat as local, convert to UTC
    const toUtcIso = (v: string|null): string|null => {
      if (!v) return null;
      const d = new Date(v);
      return isNaN(d.getTime()) ? null : d.toISOString();
    };

    const dto = {
      ...raw,
      startDate: toUtcIso(raw.startDate),
      endDate:   toUtcIso(raw.endDate),
    };

    const currentId = this.sid();
    const obs = currentId ? this.svc.update(currentId, dto) : this.svc.create(dto);
    obs.subscribe({
      next: s => {
        this.sid.set(s.id);
        this.isEdit = true;
        this.savingS.set(false);
        this.toast.success(currentId ? 'Survey updated!' : 'Survey created! Now add your questions.');
        this.loadQ(s.id);
      },
      error: (err) => {
        this.savingS.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to save survey.');
      }
    });
  }

  loadQ(id: number): void {
    this.loadingQ.set(true);
    this.qsvc.getAll(id).subscribe({
      next: qs => { this.questions.set(qs); this.loadingQ.set(false); },
      error: () => { this.loadingQ.set(false); this.toast.error('Failed to load questions.'); }
    });
  }

  openAdd(): void {
    this.editQId.set(null);
    this.opts.clear();
    this.qf.reset({ type: 'ShortText', isRequired: false, order: this.questions().length });
    this.showQF.set(true);
  }

  openEdit(q: QuestionResponseDto): void {
    this.editQId.set(q.id);
    this.opts.clear();
    this.qf.patchValue({ text: q.text, type: q.type, isRequired: q.isRequired, order: q.order });
    q.options.forEach((o, i) =>
      this.opts.push(this.fb.group({ text: [o.text, Validators.required], order: [i] }))
    );
    this.showQF.set(true);
  }

  cancelQ(): void {
    this.showQF.set(false);
    this.editQId.set(null);
    this.opts.clear();
    this.qf.reset({ type: 'ShortText', isRequired: false, order: 0 });
  }

  addOpt(): void {
    this.opts.push(this.fb.group({ text: ['', Validators.required], order: [this.opts.length] }));
  }

  rmOpt(i: number): void { this.opts.removeAt(i); }

  onTypeChange(): void {
    if (!this.needsOpts()) this.opts.clear();
  }

  saveQ(): void {
    this.qf.markAllAsTouched();
    const id = this.sid();
    if (this.qf.invalid || !id) return;
    if (this.needsOpts() && !this.opts.length) {
      this.toast.warning('Add at least one answer option.');
      return;
    }
    this.savingQ.set(true);
    const dto = this.qf.value as any;
    const eid = this.editQId();
    const obs = eid ? this.qsvc.update(id, eid, dto) : this.qsvc.add(id, dto);
    obs.subscribe({
      next: () => {
        this.toast.success(eid ? 'Question updated!' : 'Question added!');
        this.savingQ.set(false);
        this.cancelQ();
        this.loadQ(id);
      },
      error: (err) => {
        this.savingQ.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to save question.');
      }
    });
  }

  askDelQ(qid: number): void { this.delQId = qid; this.qModal.set(true); }

  doDelQ(): void {
    const id = this.sid();
    if (!id) return;
    this.qsvc.delete(id, this.delQId).subscribe({
      next: () => {
        this.toast.success('Question deleted.');
        this.qModal.set(false);
        this.loadQ(id);
      },
      error: (err) => {
        this.qModal.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to delete question.');
      }
    });
  }

  toggleClonePanel(): void {
    if (!this.showClone()) {
      this.loadingSurveys.set(true);
      this.svc.getAll({ pageNumber: 1, pageSize: 50 }).subscribe({
        next: r  => { this.allSurveys.set(r.items); this.loadingSurveys.set(false); },
        error: () => { this.loadingSurveys.set(false); this.toast.error('Failed to load surveys.'); }
      });
    }
    this.showClone.set(!this.showClone());
  }

  doClone(sourceId: number): void {
    const targetId = this.sid();
    if (!targetId) return;
    this.cloningFrom.set(sourceId);
    this.svc.cloneQuestions(sourceId, targetId).subscribe({
      next: () => {
        this.toast.success('Questions cloned successfully! ✅');
        this.cloningFrom.set(null);
        this.showClone.set(false);
        this.loadQ(targetId);
      },
      error: (err) => {
        this.cloningFrom.set(null);
        this.toast.error(err?.error?.message ?? 'Clone failed. Make sure this survey is in Draft status.');
      }
    });
  }
}

// Converts a UTC ISO string (e.g. "2025-03-18T05:00:00Z") into the
// "YYYY-MM-DDTHH:mm" format that <input type="datetime-local"> expects,
// using the browser's local timezone so the user sees their own time.
function toLocalDatetimeInput(utcIso: string): string {
  const d = new Date(utcIso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
