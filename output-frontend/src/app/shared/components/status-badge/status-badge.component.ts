import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span [class]="cls">
      <span [class]="dot"></span>
      {{ label }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status = '';

  get cls(): string {
    return ({
      Draft:      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600',
      Active:     'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700',
      Closed:     'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700',
      Admin:      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700',
      Creator:    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700',
      Respondent: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600',
    })[this.status] ?? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600';
  }

  get dot(): string {
    return ({
      Active:  'w-1.5 h-1.5 rounded-full bg-emerald-500',
      Closed:  'w-1.5 h-1.5 rounded-full bg-red-500',
      Draft:   'w-1.5 h-1.5 rounded-full bg-gray-400',
      Admin:   'w-1.5 h-1.5 rounded-full bg-purple-500',
      Creator: 'w-1.5 h-1.5 rounded-full bg-blue-500',
    })[this.status] ?? 'w-1.5 h-1.5 rounded-full bg-gray-400';
  }

  get label(): string {
    return this.status;
  }
}
