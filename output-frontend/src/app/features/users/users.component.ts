import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService }  from '../../core/services/user.service';
import { AuthService }  from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { UserResponseDto } from '../../shared/models/user.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ConfirmModalComponent, EmptyStateComponent],
  template: `
<div class="fade-in space-y-6">

  <!-- Page header -->
  <div class="page-header">
    <div>
      <h1 class="page-title">User Management</h1>
      <p class="page-subtitle">
        Manage roles and access for all registered users
      </p>
    </div>
    <!-- Search -->
    @if (users().length) {
      <div class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input type="text" placeholder="Search users…"
          class="form-input pl-9 w-56 text-sm"
          [value]="searchQuery()"
          (input)="searchQuery.set($any($event.target).value)" />
      </div>
    }
  </div>

  <!-- Stats row -->
  @if (!loading() && users().length) {
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
        </div>
        <div>
          <p class="text-xs text-gray-400 font-medium">Total</p>
          <p class="text-xl font-bold text-gray-900">{{ users().length }}</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
        </div>
        <div>
          <p class="text-xs text-gray-400 font-medium">Admins</p>
          <p class="text-xl font-bold text-purple-600">{{ count('Admin') }}</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
          </svg>
        </div>
        <div>
          <p class="text-xs text-gray-400 font-medium">Creators</p>
          <p class="text-xl font-bold text-blue-600">{{ count('Creator') }}</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
        <div>
          <p class="text-xs text-gray-400 font-medium">Respondents</p>
          <p class="text-xl font-bold text-gray-600">{{ count('Respondent') }}</p>
        </div>
      </div>
    </div>
  }

  <!-- Users table -->
  <div class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

    @if (loading()) {
      <!-- Skeleton rows -->
      <div class="divide-y divide-gray-50">
        @for (i of [1,2,3,4,5]; track i) {
          <div class="flex items-center gap-4 px-6 py-4">
            <div class="skeleton w-10 h-10 rounded-xl flex-shrink-0"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-3.5 w-32 rounded"></div>
              <div class="skeleton h-3 w-48 rounded"></div>
            </div>
            <div class="skeleton h-7 w-28 rounded-lg"></div>
            <div class="skeleton h-7 w-16 rounded-lg"></div>
          </div>
        }
      </div>

    } @else if (error()) {
      <div class="p-16 text-center">
        <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg class="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <p class="font-semibold text-gray-700">{{ error() }}</p>
        <button (click)="load()" class="btn-primary mt-4">Try again</button>
      </div>

    } @else if (!filteredUsers().length && searchQuery()) {
      <div class="p-16 text-center">
        <div class="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4 text-2xl">🔍</div>
        <p class="font-semibold text-gray-700">No results for "{{ searchQuery() }}"</p>
        <p class="text-sm text-gray-400 mt-1">Try a different name or email</p>
        <button (click)="searchQuery.set('')" class="btn-secondary mt-4 btn-sm">Clear search</button>
      </div>

    } @else if (!users().length) {
      <app-empty-state icon="👥" title="No users yet"
        desc="User accounts appear here once people register." />

    } @else {

      <!-- Table header -->
      <div class="px-6 py-3.5 bg-gray-50 border-b border-gray-100 flex items-center gap-3">
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {{ filteredUsers().length }} user{{ filteredUsers().length !== 1 ? 's' : '' }}
          @if (searchQuery()) { <span class="text-indigo-500 normal-case font-normal ml-1">matching "{{ searchQuery() }}"</span> }
        </p>
      </div>

      <!-- User rows -->
      <div class="divide-y divide-gray-50">
        @for (u of filteredUsers(); track u.id) {
          <div class="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 transition-colors group">

            <!-- Avatar + name -->
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm"
                [class]="avatarCls(u.role)">
                {{ u.username[0].toUpperCase() }}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <p class="font-semibold text-gray-900 truncate">{{ u.username }}</p>
                  @if (u.id === auth.currentUser()?.userId) {
                    <span class="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full border border-indigo-100">
                      You
                    </span>
                  }
                </div>
                <p class="text-xs text-gray-400 truncate">{{ u.email }}</p>
              </div>
            </div>

            <!-- Stats pills -->
            <div class="hidden md:flex items-center gap-2 flex-shrink-0">
              <span class="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                {{ u.surveyCount }} surveys
              </span>
              <span class="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
                {{ u.responseCount }} responses
              </span>
            </div>

            <!-- Joined date -->
            <span class="hidden lg:block text-xs text-gray-400 flex-shrink-0 w-24 text-right">
              {{ u.createdAt | date:'MMM d, y' }}
            </span>

            <!-- Role selector -->
            <div class="flex-shrink-0 w-36">
              @if (u.id !== auth.currentUser()?.userId) {
                <div class="relative">
                  <select
                    class="form-select text-xs py-2 w-full appearance-none pr-7"
                    [value]="u.role"
                    [disabled]="updatingRole() === u.id"
                    (change)="changeRole(u, $event)">
                    <option value="Admin">👑 Admin</option>
                    <option value="Creator">✍️ Creator</option>
                    <option value="Respondent">🙋 Respondent</option>
                  </select>
                  @if (updatingRole() === u.id) {
                    <div class="absolute right-2 top-1/2 -translate-y-1/2">
                      <svg class="w-3.5 h-3.5 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                    </div>
                  }
                </div>
              } @else {
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
                  [class]="roleBadgeCls(u.role)">
                  {{ u.role }}
                </span>
              }
            </div>

            <!-- Delete button -->
            <div class="flex-shrink-0 w-10">
              @if (u.id !== auth.currentUser()?.userId) {
                <button (click)="askDel(u)"
                  title="Delete user"
                  class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              }
            </div>
          </div>
        }
      </div>
    }
  </div>
</div>

<app-confirm-modal
  [visible]="modal()"
  [title]="'Delete ' + (target()?.username ?? 'user')"
  message="This permanently deletes the user account and all associated data. This action cannot be undone."
  confirmLabel="Delete user"
  (confirm)="doDel()"
  (cancel)="modal.set(false)" />
  `
})
export class UsersComponent implements OnInit {
  private usvc  = inject(UserService);
  auth          = inject(AuthService);
  private toast = inject(ToastService);

  loading      = signal(true);
  error        = signal<string|null>(null);
  users        = signal<UserResponseDto[]>([]);
  modal        = signal(false);
  target       = signal<UserResponseDto|null>(null);
  updatingRole = signal<number|null>(null);
  searchQuery  = signal('');

  filteredUsers = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.users();
    return this.users().filter(u =>
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.usvc.getAll().subscribe({
      next: u  => { this.users.set(u); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Failed to load users.');
      }
    });
  }

  changeRole(u: UserResponseDto, e: Event) {
    const role = (e.target as HTMLSelectElement).value;
    this.updatingRole.set(u.id);
    this.usvc.updateRole(u.id, { role }).subscribe({
      next: updated => {
        this.updatingRole.set(null);
        this.toast.success(`${u.username} is now ${role}.`);
        this.users.update(l => l.map(x => x.id === u.id ? updated : x));
      },
      error: (err) => {
        this.updatingRole.set(null);
        (e.target as HTMLSelectElement).value = u.role;
        this.toast.error(err?.error?.message ?? 'Failed to update role.');
      }
    });
  }

  askDel(u: UserResponseDto) { this.target.set(u); this.modal.set(true); }

  doDel() {
    const t = this.target();
    if (!t) return;
    this.usvc.delete(t.id).subscribe({
      next: () => {
        this.toast.success(`"${t.username}" deleted.`);
        this.users.update(l => l.filter(x => x.id !== t.id));
        this.modal.set(false);
        this.target.set(null);
      },
      error: (err) => {
        this.modal.set(false);
        this.toast.error(err?.error?.message ?? 'Failed to delete user.');
      }
    });
  }

  count(role: string) { return this.users().filter(u => u.role === role).length; }

  avatarCls(role: string): string {
    return ({
      Admin:      'bg-purple-100 text-purple-700',
      Creator:    'bg-blue-100 text-blue-700',
      Respondent: 'bg-gray-100 text-gray-600'
    })[role as keyof object] ?? 'bg-gray-100 text-gray-600';
  }

  roleBadgeCls(role: string): string {
    return ({
      Admin:      'bg-purple-50 text-purple-700',
      Creator:    'bg-blue-50 text-blue-700',
      Respondent: 'bg-gray-100 text-gray-600'
    })[role as keyof object] ?? 'bg-gray-100 text-gray-600';
  }
}
