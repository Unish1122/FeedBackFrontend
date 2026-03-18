import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-20 text-center px-4">
      <div class="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl mb-5">
        {{ icon }}
      </div>
      <h3 class="text-base font-semibold text-gray-800">{{ title }}</h3>
      @if (desc) {
        <p class="text-sm text-gray-400 mt-1.5 max-w-xs leading-relaxed">{{ desc }}</p>
      }
      <div class="mt-5">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class EmptyStateComponent {
  @Input() icon = '📭';
  @Input() title = 'Nothing here yet';
  @Input() desc = '';
}
