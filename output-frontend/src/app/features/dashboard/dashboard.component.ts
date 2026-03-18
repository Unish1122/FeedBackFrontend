import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SurveyService } from '../../core/services/survey.service';
import { AuthService }   from '../../core/services/auth.service';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { SurveyListDto } from '../../shared/models/survey.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SpinnerComponent, StatusBadgeComponent],
  template: `
<div class="fade-in space-y-8">
  <div class="page-header">
    <div>
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Welcome back, <b>{{ auth.currentUser()?.username }}</b> 👋</p>
    </div>
    <a routerLink="/surveys/new" class="btn-primary">＋ New Survey</a>
  </div>

  @if (loading()) {
    <app-spinner [show]="true" label="Loading dashboard…" />

  } @else {
    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="stat-card">
        <div class="stat-icon bg-blue-50">📋</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Surveys</p>
          <p class="text-2xl font-bold text-slate-900 mt-0.5">{{ totalCount() }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-emerald-50">✅</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Active</p>
          <p class="text-2xl font-bold text-emerald-600 mt-0.5">{{ stats().active }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-slate-50">📝</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Draft</p>
          <p class="text-2xl font-bold text-slate-600 mt-0.5">{{ stats().draft }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-purple-50">💬</div>
        <div>
          <p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Responses</p>
          <p class="text-2xl font-bold text-purple-600 mt-0.5">{{ stats().responses }}</p>
        </div>
      </div>
    </div>

    <!-- Recent Surveys -->
    <div class="card">
      <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <h2 class="font-semibold text-slate-900">Recent Surveys</h2>
        <a routerLink="/surveys" class="text-sm text-primary-600 hover:underline font-medium">View all →</a>
      </div>

      @if (!surveys().length) {
        <div class="py-16 text-center">
          <div class="text-4xl mb-3">📭</div>
          <p class="font-semibold text-slate-600">No surveys yet</p>
          <p class="text-sm text-slate-400 mt-1">Create your first survey to get started</p>
          <a routerLink="/surveys/new" class="btn-primary mt-4 inline-flex">Create Survey</a>
        </div>
      } @else {
        <div class="tbl-wrap rounded-none border-0 border-b border-slate-100">
          <table class="tbl">
            <thead>
              <tr>
                <th>Survey</th>
                <th>Status</th>
                <th>Responses</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (s of surveys(); track s.id) {
                <tr>
                  <td>
                    <p class="font-semibold text-slate-900">{{ s.title }}</p>
                    <p class="text-xs text-slate-400 font-mono">v{{ s.currentVersion }}</p>
                  </td>
                  <td><app-status-badge [status]="s.status" /></td>
                  <td><span class="font-semibold">{{ s.responseCount }}</span></td>
                  <td class="text-slate-400 text-xs">{{ s.createdAt | date:'MMM d, y' }}</td>
                  <td>
                    <div class="flex gap-1">
                      <a [routerLink]="['/surveys', s.id, 'edit']" class="btn-ghost btn-sm" title="Edit">✏️</a>
                      <a [routerLink]="['/surveys', s.id, 'analytics']" class="btn-ghost btn-sm" title="Analytics">📊</a>
                      <a [routerLink]="['/surveys', s.id, 'responses']" class="btn-ghost btn-sm" title="Responses">👁</a>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

  }
</div>
  `
})
export class DashboardComponent implements OnInit {
  private svc = inject(SurveyService);
  auth = inject(AuthService);

  loading    = signal(true);
  surveys    = signal<SurveyListDto[]>([]);
  totalCount = signal(0);
  stats      = signal({ active: 0, draft: 0, closed: 0, responses: 0 });
  origin     = window.location.origin;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    // Fetch with larger page to get accurate totals for stats
    this.svc.getAll({ pageNumber: 1, pageSize: 50 }).subscribe({
      next: r => {
        this.surveys.set(r.items.slice(0, 6)); // show only 6 on dashboard
        this.totalCount.set(r.totalCount);
        this.stats.set({
          active:    r.items.filter(s => s.status === 'Active').length,
          draft:     r.items.filter(s => s.status === 'Draft').length,
          closed:    r.items.filter(s => s.status === 'Closed').length,
          responses: r.items.reduce((a, s) => a + s.responseCount, 0)
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
