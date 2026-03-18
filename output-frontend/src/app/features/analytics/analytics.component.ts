import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { ExportService }    from '../../core/services/export.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
// EmptyStateComponent removed — not used in analytics template
import { SurveyAnalyticsDto, QuestionAnalyticsDto } from '../../shared/models/analytics.model';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink, SpinnerComponent],
  template: `
<div class="fade-in space-y-6">
  <div class="page-header">
    <div>
      <h1 class="page-title">Analytics</h1>
      <p class="page-subtitle">{{ data()?.surveyTitle ?? 'Loading…' }}</p>
    </div>
    <div class="flex gap-2">
      <button (click)="csv()" class="btn-secondary" [disabled]="!data()">⬇ Export CSV</button>
      <a [routerLink]="['/surveys',sid,'responses']" class="btn-secondary">👁 Responses</a>
      <a routerLink="/surveys" class="btn-ghost">← Back</a>
    </div>
  </div>

  @if (loading()) {
    <app-spinner [show]="true" label="Loading analytics…" />
  } @else if (error()) {
    <div class="card p-12 text-center">
      <div class="text-5xl mb-4">⚠️</div>
      <h2 class="text-xl font-semibold text-slate-800">Failed to load analytics</h2>
      <p class="text-sm text-slate-500 mt-2">{{ error() }}</p>
      <button (click)="load()" class="btn-primary mt-5">🔄 Retry</button>
    </div>
  } @else if (!data() || data()!.totalResponses === 0) {
    <div class="card p-12 text-center">
      <div class="text-5xl mb-4">📊</div>
      <h2 class="text-xl font-semibold text-slate-800">No responses yet</h2>
      <p class="text-sm text-slate-500 mt-2">Analytics will appear once people respond to this survey.</p>
    </div>
  } @else {

    <!-- Summary Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="stat-card">
        <div class="stat-icon bg-blue-50">💬</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Responses</p>
          <p class="text-3xl font-bold text-slate-900 mt-0.5">{{ data()!.totalResponses }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-purple-50">❓</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Questions</p>
          <p class="text-3xl font-bold text-slate-900 mt-0.5">{{ data()!.questions.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-amber-50">⭐</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Avg Rating</p>
          <p class="text-3xl font-bold text-amber-500 mt-0.5">
            {{ avgRating() > 0 ? (avgRating() | number:'1.1-1') : '–' }}
          </p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-emerald-50">📅</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Active Days</p>
          <p class="text-3xl font-bold text-emerald-600 mt-0.5">{{ data()!.dateWiseCounts.length }}</p>
        </div>
      </div>
    </div>

    <!-- Response Trend -->
    @if (data()!.dateWiseCounts.length) {
      <div class="card p-6">
        <h2 class="font-semibold text-slate-900 mb-5">📅 Response Trend</h2>
        <div class="space-y-2.5">
          @for (d of data()!.dateWiseCounts; track d.date) {
            <div class="flex items-center gap-3">
              <span class="text-xs text-slate-400 font-mono w-24 flex-shrink-0 text-right">{{ d.date }}</span>
              <div class="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden">
                <div class="bg-gradient-to-r from-primary-500 to-indigo-500 h-4 rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                  [style.width]="barW(d.count)+'%'">
                  @if (barW(d.count) > 15) {
                    <span class="text-white text-xs font-bold">{{ d.count }}</span>
                  }
                </div>
              </div>
              @if (barW(d.count) <= 15) {
                <span class="text-xs font-bold text-slate-600 w-6 text-right">{{ d.count }}</span>
              }
            </div>
          }
        </div>
      </div>
    }

    <!-- Per-Question Analytics -->
    <div class="space-y-5">
      @for (q of data()!.questions; track q.questionId; let i = $index) {
        <div class="card p-6">
          <div class="flex items-start gap-3 mb-5">
            <span class="w-8 h-8 rounded-lg bg-primary-600 text-white text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              {{ i + 1 }}
            </span>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-slate-900 leading-snug">{{ q.questionText }}</p>
              <span class="inline-flex mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary-600 border border-primary-100">
                {{ q.questionType }}
              </span>
            </div>
          </div>

          <!-- Rating Scale -->
          @if (q.questionType === 'RatingScale') {
            <div class="flex items-center gap-5 p-4 bg-amber-50 rounded-xl border border-amber-100">
              <div class="text-center">
                <p class="text-4xl font-bold text-amber-500">
                  {{ q.averageRating != null ? q.averageRating.toFixed(1) : '–' }}
                </p>
                <p class="text-xs text-slate-500 mt-1">out of 5</p>
              </div>
              <div>
                <div class="flex gap-0.5">
                  @for (s of [1,2,3,4,5]; track s) {
                    <span class="text-2xl" [class]="s <= (q.averageRating ?? 0) ? 'text-amber-400' : 'text-slate-200'">★</span>
                  }
                </div>
                <p class="text-sm text-slate-500 mt-1">
                  {{ totalForQ(q) }} response{{ totalForQ(q) !== 1 ? 's' : '' }}
                </p>
              </div>
            </div>
          }

          <!-- Single / Multiple Choice -->
          @if (q.optionDistributions.length) {
            <div class="space-y-3">
              @for (o of q.optionDistributions; track o.optionId) {
                <div>
                  <div class="flex justify-between text-sm mb-1.5">
                    <span class="font-medium text-slate-800 truncate mr-3">{{ o.optionText }}</span>
                    <span class="text-slate-500 flex-shrink-0">
                      {{ o.count }} · <b>{{ o.percentage.toFixed(1) }}%</b>
                    </span>
                  </div>
                  <div class="bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div class="h-3 rounded-full transition-all duration-700"
                      [class]="o.percentage >= 50 ? 'bg-primary-500' : o.percentage >= 25 ? 'bg-indigo-400' : 'bg-slate-300'"
                      [style.width]="o.percentage + '%'">
                    </div>
                  </div>
                </div>
              }
            </div>
          }

          <!-- Text Responses -->
          @if (q.textResponses.length) {
            <div>
              <p class="text-xs text-slate-500 uppercase font-bold tracking-wide mb-3">
                {{ q.textResponses.length }} text response{{ q.textResponses.length !== 1 ? 's' : '' }}
              </p>
              <div class="space-y-2 max-h-64 overflow-y-auto">
                @for (t of q.textResponses; track $index) {
                  <div class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm text-slate-700 leading-relaxed">
                    "{{ t }}"
                  </div>
                }
              </div>
            </div>
          }

          <!-- No data for this question -->
          @if (!q.optionDistributions.length && !q.textResponses.length && q.questionType !== 'RatingScale') {
            <p class="text-sm text-slate-400 italic text-center py-4">No responses for this question yet.</p>
          }
        </div>
      }
    </div>
  }
</div>
  `
})
export class AnalyticsComponent implements OnInit {
  private asvc  = inject(AnalyticsService);
  private exp   = inject(ExportService);
  private route = inject(ActivatedRoute);

  sid     = 0;
  loading = signal(true);
  data    = signal<SurveyAnalyticsDto|null>(null);
  error   = signal<string|null>(null);

  ngOnInit() {
    this.sid = +this.route.snapshot.paramMap.get('id')!;
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.asvc.get(this.sid).subscribe({
      next: d => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message ?? err?.error?.details ?? null;
        this.error.set(msg ?? 'Failed to load analytics. Please try again.');
      }
    });
  }

  avgRating(): number {
    const qs = (this.data()?.questions ?? []).filter(q => q.questionType === 'RatingScale' && q.averageRating != null);
    if (!qs.length) return 0;
    return qs.reduce((s, q) => s + (q.averageRating ?? 0), 0) / qs.length;
  }

  barW(count: number): number {
    const max = Math.max(...(this.data()?.dateWiseCounts ?? []).map(d => d.count), 1);
    return (count / max) * 100;
  }

  totalForQ(q: QuestionAnalyticsDto): number {
    const opts  = q.optionDistributions ?? [];
    const texts = q.textResponses ?? [];
    return opts.length ? opts.reduce((s, o) => s + o.count, 0) : texts.length;
  }

  csv() {
    this.exp.exportCsv(this.sid).subscribe(b => this.exp.download(b, `analytics_${this.sid}.csv`));
  }
}
