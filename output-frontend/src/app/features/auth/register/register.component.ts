import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
<div class="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
  <div class="w-full max-w-sm">

    <!-- Logo -->
    <div class="text-center mb-8">
      <div class="inline-flex w-14 h-14 rounded-2xl bg-indigo-600 items-center justify-center shadow-lg mb-4">
        <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
            d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
        </svg>
      </div>
      <h1 class="text-2xl font-bold text-gray-900">Create your account</h1>
      <p class="text-gray-500 text-sm mt-1">Start building surveys in minutes</p>
    </div>

    <!-- Card -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-7 fade-in">

      <!-- Server error -->
      @if (serverError()) {
        <div class="mb-5 flex items-center gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
          <svg class="w-5 h-5 flex-shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <p class="text-sm font-medium text-red-700">{{ serverError() }}</p>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4" novalidate>

        <div class="form-group">
          <label class="form-label">Username</label>
          <input formControlName="username" type="text" class="form-input"
            placeholder="Choose a username" autocomplete="username"
            [class.!border-red-400]="bad('username')" />
          @if (bad('username')) { <p class="form-error">Required · max 100 characters</p> }
        </div>

        <div class="form-group">
          <label class="form-label">Email address</label>
          <input formControlName="email" type="email" class="form-input"
            placeholder="you@example.com" autocomplete="email"
            [class.!border-red-400]="bad('email')" />
          @if (bad('email')) { <p class="form-error">Valid email address required</p> }
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <div class="relative">
            <input formControlName="password" [type]="show() ? 'text' : 'password'"
              class="form-input pr-11" placeholder="Min 6 characters"
              autocomplete="new-password"
              [class.!border-red-400]="bad('password')" />
            <button type="button" (click)="show.set(!show())"
              class="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                @if (show()) {
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                } @else {
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                }
              </svg>
            </button>
          </div>
          @if (bad('password')) { <p class="form-error">Minimum 6 characters required</p> }
        </div>

        <!-- What you get as a Creator -->
        <div class="rounded-xl bg-indigo-50 border border-indigo-100 p-3.5">
          <p class="text-xs font-semibold text-indigo-700 mb-2">✓ Your account includes:</p>
          <ul class="space-y-1">
            <li class="flex items-center gap-2 text-xs text-indigo-600">
              <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
              </svg>
              Create and manage unlimited surveys
            </li>
            <li class="flex items-center gap-2 text-xs text-indigo-600">
              <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
              </svg>
              View responses and analytics
            </li>
            <li class="flex items-center gap-2 text-xs text-indigo-600">
              <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
              </svg>
              Share surveys via public link — no login needed for respondents
            </li>
          </ul>
        </div>

        <button type="submit" class="btn-primary btn-lg w-full"
          [disabled]="loading() || form.invalid">
          @if (loading()) {
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            Creating account…
          } @else {
            Create account
          }
        </button>
      </form>
    </div>

    <p class="text-center text-sm text-gray-500 mt-5">
      Already have an account?
      <a routerLink="/auth/login"
        class="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors">
        Sign in
      </a>
    </p>
  </div>
</div>
  `
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  // No role field — backend always creates Creator
  form = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(100)]],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading     = signal(false);
  show        = signal(false);
  serverError = signal<string|null>(null);

  bad(f: string) {
    const c = this.form.get(f);
    return c?.invalid && c.touched;
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.serverError.set(null);
    this.auth.register(this.form.value as any).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('Account created! Welcome to FeedbackApp 🎉');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.serverError.set(err?.error?.message ?? 'Registration failed. Please try again.');
      }
    });
  }
}
