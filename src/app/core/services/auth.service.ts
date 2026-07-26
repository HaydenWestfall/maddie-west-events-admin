import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthUser } from '../models';
import { API_BASE } from '../api';

const TOKEN_KEY = 'mwe_admin_token';
const USER_KEY = 'mwe_admin_user';
const API = API_BASE;

interface GoogleLoginApiResponse {
  success: boolean;
  data: {
    token: string;
    expiresAt: string;
    email: string;
    role: string;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private _user = signal<AuthUser | null>(this.loadUser());

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());

  private loadUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  async loginWithGoogle(idToken: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<GoogleLoginApiResponse>(`${API}/auth/google`, { idToken })
    );

    if (res?.success && res.data?.token) {
      const user: AuthUser = { email: res.data.email, role: res.data.role };
      localStorage.setItem(TOKEN_KEY, res.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      this._token.set(res.data.token);
      this._user.set(user);
      this.router.navigate(['/dashboard']);
    }
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }
}
