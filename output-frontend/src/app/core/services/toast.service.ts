import { Injectable, signal } from '@angular/core';
export type ToastType = 'success'|'error'|'info'|'warning';
export interface Toast { id: number; message: string; type: ToastType; }
@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  toasts = this._toasts.asReadonly();
  private n = 0;
  show(message: string, type: ToastType = 'info', duration = 4000) {
    const id = ++this.n;
    this._toasts.update(t => [...t, { id, message, type }]);
    setTimeout(() => this.remove(id), duration);
  }
  success(m: string) { this.show(m, 'success'); }
  error(m: string)   { this.show(m, 'error', 6000); }
  info(m: string)    { this.show(m, 'info'); }
  warning(m: string) { this.show(m, 'warning'); }
  remove(id: number) { this._toasts.update(t => t.filter(x => x.id !== id)); }
}
