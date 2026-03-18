import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginDto, RegisterDto, AuthResponseDto } from '../../shared/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<AuthResponseDto|null>(this.load());
  currentUser    = this._user.asReadonly();
  isAuthenticated = computed(() => !!this._user());
  isAdmin   = computed(() => this._user()?.role === 'Admin');
  isCreator = computed(() => ['Admin','Creator'].includes(this._user()?.role ?? ''));

  constructor(private http: HttpClient, private router: Router) {}

  register(dto: RegisterDto) {
    return this.http.post<AuthResponseDto>(`${environment.apiUrl}/api/auth/register`, dto)
      .pipe(tap(r => this.save(r)));
  }
  login(dto: LoginDto) {
    return this.http.post<AuthResponseDto>(`${environment.apiUrl}/api/auth/login`, dto)
      .pipe(tap(r => this.save(r)));
  }
  logout() {
    localStorage.removeItem('_fbuser');
    this._user.set(null);
    this.router.navigate(['/auth/login']);
  }
  getToken() { return this._user()?.token ?? null; }
  private save(u: AuthResponseDto) {
    localStorage.setItem('_fbuser', JSON.stringify(u));
    this._user.set(u);
  }
  private load(): AuthResponseDto|null {
    try { const r = localStorage.getItem('_fbuser'); return r ? JSON.parse(r) : null; }
    catch { return null; }
  }
}
