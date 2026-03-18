import { Component, Input, Output, EventEmitter } from '@angular/core';
@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    @if (visible) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4"
           (click)="cancel.emit()">
        <div class="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-0 overflow-hidden scale-in"
             (click)="$event.stopPropagation()">

          <!-- Top accent bar -->
          <div class="h-1 bg-red-500 w-full"></div>

          <div class="p-6">
            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-bold text-gray-900">{{ title }}</h3>
                <p class="text-sm text-gray-500 mt-1 leading-relaxed">{{ message }}</p>
              </div>
            </div>

            <div class="flex gap-3 mt-6 justify-end">
              <button class="btn-secondary" (click)="cancel.emit()">Cancel</button>
              <button class="btn-danger" (click)="confirm.emit()">{{ confirmLabel }}</button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmModalComponent {
  @Input() visible = false;
  @Input() title = 'Confirm';
  @Input() message = 'Are you sure?';
  @Input() confirmLabel = 'Confirm';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel  = new EventEmitter<void>();
}
