import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SurveyService } from '../../../core/services/survey.service';
import { ExportService } from '../../../core/services/export.service';
import { ToastService }  from '../../../core/services/toast.service';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SurveyListDto } from '../../../shared/models/survey.model';
import { PaginatedResult } from '../../../shared/models/common.model';

@Component({
  selector: 'app-survey-list',
  standalone: true,
  imports: [CommonModule, RouterLink, SpinnerComponent, PaginationComponent,
            ConfirmModalComponent, StatusBadgeComponent, EmptyStateComponent],
  template: `
<div class="fade-in space-y-6">
  <div class="page-header">
    <div>
      <h1 class="page-title">Surveys</h1>
      <p class="page-subtitle">{{ result()?.totalCount ?? 0 }} surveys total</p>
    </div>
    <a routerLink="/surveys/new" class="btn-primary">＋ New Survey</a>
  </div>

  <div class="card">
    @if (loading()) {
      <div class="p-8"><app-spinner [show]="true" label="Loading surveys…" /></div>
    } @else if (!result()?.items?.length) {
      <app-empty-state icon="📭" title="No surveys yet" desc="Create your first survey to get started.">
        <a routerLink="/surveys/new" class="btn-primary mt-4 inline-flex">＋ Create Survey</a>
      </app-empty-state>
    } @else {
      <div class="tbl-wrap rounded-none border-0 border-b border-slate-100">
        <table class="tbl">
          <thead>
            <tr>
              <th>Survey</th>
              <th>Public Link</th>
              <th>Status</th>
              <th>Ver</th>
              <th>Responses</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (s of result()!.items; track s.id) {
              <tr>
                <td>
                  <a [routerLink]="['/surveys', s.id]"
                     class="font-semibold text-gray-900 max-w-[200px] truncate block hover:text-indigo-600 transition-colors"
                     [title]="s.title">{{ s.title }}</a>
                </td>

                <td>
                  @if (s.status === 'Active') {
                    <div class="flex items-center gap-1.5">
                      <a [href]="surveyUrl(s)" target="_blank" rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-800 hover:underline"
                        title="Open survey">🔗 Open</a>
                      <button (click)="copyLink(s)"
                        class="text-xs font-medium text-slate-500 hover:text-slate-700 border border-slate-200 rounded px-1.5 py-0.5 hover:bg-slate-50"
                        title="Copy link">📋 Copy</button>
                    </div>
                    <p class="text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[140px]">
                      /survey/{{ s.publicToken.slice(0, 8) }}…
                    </p>
                  } @else {
                    <span class="text-xs text-slate-400 italic">
                      {{ s.status === 'Draft' ? 'Publish to enable link' : 'Survey closed' }}
                    </span>
                  }
                </td>

                <td><app-status-badge [status]="s.status" /></td>
                <td class="text-slate-400 text-xs">v{{ s.currentVersion }}</td>
                <td><span class="font-semibold">{{ s.responseCount }}</span></td>
                <td class="text-slate-400 text-xs whitespace-nowrap">{{ s.createdAt | date:'MMM d, y' }}</td>

                <td>
                  <div class="flex items-center gap-1 flex-wrap min-w-max">
                    <a [routerLink]="['/surveys', s.id]"               class="btn-ghost btn-sm"      title="View details">🔍</a>
                    <a [routerLink]="['/surveys', s.id, 'edit']"      class="btn-secondary btn-sm"              >✏️ Edit</a>
                    <a [routerLink]="['/surveys', s.id, 'responses']" class="btn-ghost btn-sm"      title="Responses">👁</a>
                    <a [routerLink]="['/surveys', s.id, 'analytics']" class="btn-ghost btn-sm"      title="Analytics">📊</a>

                    @if (s.status === 'Draft') {
                      <button (click)="publish(s)" [disabled]="busy() === s.id" class="btn-success btn-sm">
                        @if (busy() === s.id) { … } @else { ▶ Publish }
                      </button>
                    }
                    @if (s.status === 'Active') {
                      <button (click)="unpublish(s)" [disabled]="busy() === s.id" class="btn-warning btn-sm" title="Move to Draft">⏸</button>
                      <button (click)="close(s)"     [disabled]="busy() === s.id" class="btn-secondary btn-sm" title="Close survey">🔒</button>
                    }

                    <!-- Clone Questions button — opens the clone modal for this survey as TARGET -->
                    <button (click)="openCloneModal(s)" class="btn-ghost btn-sm" title="Clone questions from another survey">
                      📋 Clone
                    </button>

                    <button (click)="csv(s)"    class="btn-ghost btn-sm" title="Export CSV">⬇</button>
                    <button (click)="askDel(s)" class="btn-danger btn-sm" title="Delete">🗑</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="px-5">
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

<!-- ══════════════════════════════════════════════════════
     CLONE QUESTIONS MODAL
     Target = cloneTarget() (the survey you clicked 📋 on)
     Source = user picks from the list
     ══════════════════════════════════════════════════════ -->
@if (cloneModal()) {
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" (click)="closeCloneModal()">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in" (click)="$event.stopPropagation()">

      <!-- Modal header -->
      <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div>
          <h2 class="text-lg font-bold text-slate-900">📋 Clone Questions</h2>
          <p class="text-xs text-slate-500 mt-0.5">
            Copying INTO: <b class="text-slate-700">{{ cloneTarget()?.title }}</b>
          </p>
        </div>
        <button (click)="closeCloneModal()" class="text-slate-400 hover:text-slate-700 text-xl leading-none p-1">✕</button>
      </div>

      <!-- Target survey must be Draft warning -->
      @if (cloneTarget()?.status !== 'Draft') {
        <div class="mx-6 mt-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
          <p class="text-sm text-amber-700 font-medium">
            ⚠️ <b>"{{ cloneTarget()?.title }}"</b> is {{ cloneTarget()?.status }}, not Draft.
          </p>
          <p class="text-xs text-amber-600 mt-1">Questions can only be cloned into a <b>Draft</b> survey. Unpublish it first.</p>
        </div>
      }

      <!-- Source survey selector -->
      <div class="px-6 py-4">
        <p class="text-sm font-semibold text-slate-700 mb-3">
          Select a source survey to copy questions from:
        </p>

        @if (loadingCloneSources()) {
          <div class="py-6"><app-spinner [show]="true" label="Loading surveys…" /></div>
        } @else if (!cloneSources().length) {
          <div class="text-center py-8 text-slate-400">
            <div class="text-3xl mb-2">📭</div>
            <p class="text-sm">No other surveys available to clone from.</p>
            <p class="text-xs mt-1">Source surveys must have at least one question.</p>
          </div>
        } @else {
          <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
            @for (s of cloneSources(); track s.id) {
              <div class="flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150 cursor-pointer"
                [class]="cloneSourceId() === s.id
                  ? 'border-primary-400 bg-primary-50 shadow-sm'
                  : 'border-slate-200 hover:border-primary-200 hover:bg-slate-50'"
                (click)="cloneSourceId.set(s.id)">
                <div class="flex items-center gap-3 min-w-0">
                  <!-- Radio indicator -->
                  <div class="w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
                    [class]="cloneSourceId() === s.id ? 'border-primary-600' : 'border-slate-300'">
                    @if (cloneSourceId() === s.id) {
                      <div class="w-2 h-2 rounded-full bg-primary-600"></div>
                    }
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-slate-800 truncate">{{ s.title }}</p>
                    <p class="text-xs text-slate-400">
                      v{{ s.currentVersion }} ·
                      <span [class]="s.status === 'Active' ? 'text-emerald-600 font-medium' : ''">{{ s.status }}</span>
                    </p>
                  </div>
                </div>
                <span class="text-xs text-slate-400 flex-shrink-0 ml-2">{{ s.responseCount }} resp.</span>
              </div>
            }
          </div>
        }
      </div>

      <!-- Modal footer -->
      <div class="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
        <p class="text-xs text-slate-400">
          Questions will be <b>appended</b> to existing questions in the target survey.
        </p>
        <div class="flex gap-2 flex-shrink-0 ml-4">
          <button (click)="closeCloneModal()" class="btn-secondary btn-sm">Cancel</button>
          <button (click)="doClone()"
            [disabled]="!cloneSourceId() || cloneTarget()?.status !== 'Draft' || cloning()"
            class="btn-primary btn-sm">
            @if (cloning()) { <app-spinner [show]="true" size="sm" /> Clone… }
            @else { 📋 Clone Questions }
          </button>
        </div>
      </div>
    </div>
  </div>
}

<!-- Delete confirm modal -->
<app-confirm-modal
  [visible]="deleteModal()"
  title="Delete Survey"
  message="Permanently deletes this survey and all its data. This cannot be undone."
  confirmLabel="Delete"
  (confirm)="doDelete()"
  (cancel)="deleteModal.set(false)" />
  `
})
export class SurveyListComponent implements OnInit {
  private svc   = inject(SurveyService);
  private exp   = inject(ExportService);
  private toast = inject(ToastService);

  // List state
  loading = signal(true);
  result  = signal<PaginatedResult<SurveyListDto>|null>(null);
  page    = signal(1);
  busy    = signal<number|null>(null);

  // Delete modal
  deleteModal = signal(false);
  private delId = 0;

  // Clone modal
  cloneModal         = signal(false);
  cloneTarget        = signal<SurveyListDto|null>(null);
  cloneSources       = signal<SurveyListDto[]>([]);
  cloneSourceId      = signal<number|null>(null);
  loadingCloneSources = signal(false);
  cloning            = signal(false);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll({ pageNumber: this.page(), pageSize: 10 }).subscribe({
      next:  r  => { this.result.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onPage(p: number) { this.page.set(p); this.load(); }

  surveyUrl(s: SurveyListDto) {
    return `${window.location.origin}/survey/${s.publicToken}`;
  }

  copyLink(s: SurveyListDto) {
    navigator.clipboard.writeText(this.surveyUrl(s))
      .then(() => this.toast.success('Link copied! 📋'))
      .catch(() => this.toast.error('Could not copy. Please copy it manually.'));
  }

  publish(s: SurveyListDto) {
    this.busy.set(s.id);
    this.svc.publish(s.id).subscribe({
      next: () => { this.busy.set(null); this.toast.success('Survey published! 🚀'); this.load(); },
      error: (e) => { this.busy.set(null); this.toast.error(e?.error?.message ?? 'Failed to publish.'); }
    });
  }

  unpublish(s: SurveyListDto) {
    this.busy.set(s.id);
    this.svc.unpublish(s.id).subscribe({
      next: () => { this.busy.set(null); this.toast.info('Moved back to Draft.'); this.load(); },
      error: (e) => { this.busy.set(null); this.toast.error(e?.error?.message ?? 'Failed to unpublish.'); }
    });
  }

  close(s: SurveyListDto) {
    this.busy.set(s.id);
    this.svc.close(s.id).subscribe({
      next: () => { this.busy.set(null); this.toast.warning('Survey closed.'); this.load(); },
      error: (e) => { this.busy.set(null); this.toast.error(e?.error?.message ?? 'Failed to close.'); }
    });
  }

  askDel(s: SurveyListDto) { this.delId = s.id; this.deleteModal.set(true); }
  doDelete() {
    this.svc.delete(this.delId).subscribe({
      next: () => { this.toast.success('Survey deleted.'); this.deleteModal.set(false); this.load(); },
      error: (e) => { this.deleteModal.set(false); this.toast.error(e?.error?.message ?? 'Failed to delete.'); }
    });
  }

  csv(s: SurveyListDto) {
    this.exp.exportCsv(s.id).subscribe({
      next: b  => this.exp.download(b, `survey_${s.id}.csv`),
      error: () => this.toast.error('Export failed.')
    });
  }

  // ── Clone Modal ──────────────────────────────────────────────

  openCloneModal(target: SurveyListDto) {
    this.cloneTarget.set(target);
    this.cloneSourceId.set(null);
    this.cloneModal.set(true);

    // Load all other surveys as potential sources
    this.loadingCloneSources.set(true);
    this.svc.getAll({ pageNumber: 1, pageSize: 50 }).subscribe({
      next: r => {
        // Exclude the target survey itself from sources
        this.cloneSources.set(r.items.filter(s => s.id !== target.id));
        this.loadingCloneSources.set(false);
      },
      error: () => {
        this.loadingCloneSources.set(false);
        this.toast.error('Failed to load surveys.');
      }
    });
  }

  closeCloneModal() {
    this.cloneModal.set(false);
    this.cloneTarget.set(null);
    this.cloneSourceId.set(null);
    this.cloning.set(false);
  }

  doClone() {
    const sourceId = this.cloneSourceId();
    const target   = this.cloneTarget();
    if (!sourceId || !target) return;

    this.cloning.set(true);
    this.svc.cloneQuestions(sourceId, target.id).subscribe({
      next: () => {
        this.cloning.set(false);
        const sourceName = this.cloneSources().find(s => s.id === sourceId)?.title ?? 'source survey';
        this.toast.success(`Questions from "${sourceName}" cloned into "${target.title}"! ✅`);
        this.closeCloneModal();
        this.load();
      },
      error: (e) => {
        this.cloning.set(false);
        this.toast.error(e?.error?.message ?? 'Clone failed. Target survey must be in Draft status.');
      }
    });
  }
}
