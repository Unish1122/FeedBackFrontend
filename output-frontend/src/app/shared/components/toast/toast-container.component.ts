import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 w-80 sm:w-96 pointer-events-none">
      @for (t of ts.toasts(); track t.id) {
        <div class="flex items-start gap-3 p-4 rounded-2xl shadow-lg border text-sm fade-in pointer-events-auto"
             [class]="cls(t.type)">
          <div class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
               [class]="iconBg(t.type)">
            {{ ico(t.type) }}
          </div>
          <div class="flex-1 min-w-0 pt-0.5">
            <p class="font-semibold text-sm leading-snug" [class]="titleCls(t.type)">{{ typeLabel(t.type) }}</p>
            <p class="text-xs mt-0.5 leading-relaxed" [class]="msgCls(t.type)">{{ t.message }}</p>
          </div>
          <button (click)="ts.remove(t.id)"
            class="flex-shrink-0 w-5 h-5 rounded-md flex items-center justify-center opacity-40 hover:opacity-70 transition-opacity mt-0.5"
            [class]="closeCls(t.type)">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  ts = inject(ToastService);

  cls(t: string): string {
    return ({
      success: 'bg-white border-emerald-200',
      error:   'bg-white border-red-200',
      warning: 'bg-white border-amber-200',
      info:    'bg-white border-blue-200',
    })[t] ?? 'bg-white border-gray-200';
  }
  iconBg(t: string): string {
    return ({
      success: 'bg-emerald-100',
      error:   'bg-red-100',
      warning: 'bg-amber-100',
      info:    'bg-blue-100',
    })[t] ?? 'bg-gray-100';
  }
  titleCls(t: string): string {
    return ({
      success: 'text-emerald-800',
      error:   'text-red-800',
      warning: 'text-amber-800',
      info:    'text-blue-800',
    })[t] ?? 'text-gray-800';
  }
  msgCls(t: string): string {
    return ({
      success: 'text-emerald-600',
      error:   'text-red-600',
      warning: 'text-amber-600',
      info:    'text-blue-600',
    })[t] ?? 'text-gray-600';
  }
  closeCls(t: string): string {
    return ({
      success: 'hover:bg-emerald-100 text-emerald-700',
      error:   'hover:bg-red-100 text-red-700',
      warning: 'hover:bg-amber-100 text-amber-700',
      info:    'hover:bg-blue-100 text-blue-700',
    })[t] ?? 'hover:bg-gray-100 text-gray-700';
  }
  ico(t: string): string { return ({success:'✓', error:'✕', warning:'!', info:'i'})[t] ?? 'i'; }
  typeLabel(t: string): string { return ({success:'Success', error:'Error', warning:'Warning', info:'Info'})[t] ?? 'Notice'; }
}
