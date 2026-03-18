import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-spinner',
  standalone: true,
  template: `
    @if (show) {
      @if (fullPage) {
        <div class="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-3">
          <div class="relative">
            <div class="w-10 h-10 rounded-full border-4 border-indigo-100"></div>
            <div class="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin absolute inset-0"></div>
          </div>
          @if (label) { <p class="text-sm font-medium text-gray-500">{{ label }}</p> }
        </div>
      } @else if (size === 'sm') {
        <div class="inline-flex items-center gap-2">
          <div class="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin opacity-70"></div>
          @if (label) { <span class="text-xs opacity-70">{{ label }}</span> }
        </div>
      } @else {
        <div class="flex flex-col items-center justify-center py-16 gap-3">
          <div class="relative">
            <div [class]="sz + ' rounded-full border-4 border-indigo-100'"></div>
            <div [class]="sz + ' rounded-full border-4 border-indigo-600 border-t-transparent animate-spin absolute inset-0'"></div>
          </div>
          @if (label) { <p class="text-sm font-medium text-gray-400">{{ label }}</p> }
        </div>
      }
    }
  `
})
export class SpinnerComponent {
  @Input() show = true;
  @Input() label = '';
  @Input() size: 'sm'|'md'|'lg' = 'md';
  @Input() fullPage = false;
  get sz() { return ({ sm:'w-5 h-5', md:'w-8 h-8', lg:'w-12 h-12' })[this.size]; }
}
