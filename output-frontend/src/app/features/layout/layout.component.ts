import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
<div class="flex h-screen bg-gray-50 overflow-hidden">

  <!-- ── Sidebar ─────────────────────────────── -->
  <aside class="flex flex-col bg-white border-r border-gray-100 flex-shrink-0 z-20 transition-all duration-300"
         [class]="open() ? 'w-64' : 'w-[70px]'">

    <!-- Logo -->
    <div class="flex items-center gap-3 h-16 px-4 border-b border-gray-100 flex-shrink-0 overflow-hidden">
      <div class="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
            d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75a2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
        </svg>
      </div>
      @if (open()) {
        <div class="overflow-hidden">
          <p class="font-bold text-gray-900 text-sm leading-tight">FeedbackApp</p>
          <p class="text-[10px] text-gray-400 leading-tight">Survey Platform</p>
        </div>
      }
    </div>

    <!-- Nav -->
    <nav class="flex-1 p-3 space-y-0.5 overflow-y-auto">
      <a routerLink="/dashboard" routerLinkActive="active"
         class="sidebar-link" [class]="open() ? '' : 'justify-center !px-0'"
         [title]="open() ? '' : 'Dashboard'">
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        @if (open()) { <span>Dashboard</span> }
      </a>

      @if (auth.isCreator()) {
        <a routerLink="/surveys" routerLinkActive="active"
           class="sidebar-link" [class]="open() ? '' : 'justify-center !px-0'"
           [title]="open() ? '' : 'Surveys'">
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          @if (open()) { <span>Surveys</span> }
        </a>
      }

      @if (auth.isAdmin()) {
        <a routerLink="/users" routerLinkActive="active"
           class="sidebar-link" [class]="open() ? '' : 'justify-center !px-0'"
           [title]="open() ? '' : 'Users'">
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          @if (open()) { <span>Users</span> }
        </a>
      }
    </nav>

    <!-- User footer -->
    <div class="border-t border-gray-100 p-3 flex-shrink-0">
      @if (open()) {
        <div class="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
          <div class="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <span class="text-indigo-700 font-bold text-xs">{{ initials() }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-gray-900 truncate">{{ auth.currentUser()?.username }}</p>
            <p class="text-xs text-gray-400 truncate">{{ auth.currentUser()?.role }}</p>
          </div>
          <button (click)="auth.logout()"
            title="Sign out"
            class="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      } @else {
        <button (click)="auth.logout()"
          title="Sign out"
          class="w-full flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      }
    </div>
  </aside>

  <!-- ── Main content ─────────────────────────── -->
  <div class="flex-1 flex flex-col overflow-hidden">

    <!-- Top bar -->
    <header class="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
      <button (click)="open.set(!open())"
        class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div class="flex items-center gap-3">
        <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span class="text-xs text-gray-500 font-medium">{{ auth.currentUser()?.email }}</span>
        </div>
        <button (click)="auth.logout()"
          class="btn-secondary btn-sm hidden sm:flex">
          Sign out
        </button>
      </div>
    </header>

    <!-- Page -->
    <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <router-outlet />
    </main>
  </div>
</div>
  `
})
export class LayoutComponent {
  auth = inject(AuthService);
  open = signal(true);
  initials() {
    return this.auth.currentUser()?.username?.[0]?.toUpperCase() ?? '?';
  }
}
