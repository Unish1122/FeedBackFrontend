import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Routes that manage their own error UI — suppress global toasts for these.
 * The public survey page shows inline error states for 400/404.
 * Submission response errors are handled per-component with specific messages.
 */
const SILENT_ERROR_PATTERNS = [
  /^\/survey\//,       // GET /survey/{token}  — public survey fetch
  /\/responses$/,      // POST /api/surveys/{token}/responses — submission
];

function isSilentRoute(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return SILENT_ERROR_PATTERNS.some(p => p.test(path));
  } catch {
    return false;
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth  = inject(AuthService);
  const toast = inject(ToastService);

  const token = auth.getToken();
  const r = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(r).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!isSilentRoute(req.url)) {
        if (err.status === 401) {
          auth.logout();
          toast.error('Session expired. Please login again.');
        } else if (err.status === 403) {
          toast.error('Access denied. You don\'t have permission for this action.');
        } else if (err.status === 404) {
          toast.error('Resource not found.');
        } else if (err.status === 409) {
          toast.error(err.error?.message ?? 'Conflict — this action cannot be completed.');
        } else if (err.status === 0) {
          toast.error('Cannot reach server. Check your connection.');
        } else if (err.status >= 500) {
          toast.error('Server error. Please try again later.');
        } else if (err.status >= 400) {
          toast.error(err.error?.message ?? err.error?.details ?? 'Something went wrong.');
        }
      }
      return throwError(() => err);
    })
  );
};
