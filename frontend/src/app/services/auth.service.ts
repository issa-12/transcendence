import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError } from 'rxjs/operators';
import { Observable, throwError, of } from 'rxjs';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  profilePictureUrl: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

const API_URL = 'http://localhost:3000/api/auth';
const TOKEN_KEY = 'bookshelf_token';
const USER_KEY = 'bookshelf_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser = signal<AuthUser | null>(this.loadUserFromStorage());

  /** Reactive signal: the logged-in user (or null) */
  user = this.currentUser.asReadonly();

  /** Reactive signal: whether the user is authenticated */
  isAuthenticated = computed(() => this.currentUser() !== null);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  signup(data: { name: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/signup`, data).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((err) => throwError(() => err)),
    );
  }

  login(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/login`, data).pipe(
      tap((res) => this.handleAuthSuccess(res)),
      catchError((err) => throwError(() => err)),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Called on app startup to verify the stored token is still valid.
   */
  checkAuth(): Observable<{ user: AuthUser } | null> {
    const token = this.getToken();
    if (!token) {
      return of(null);
    }
    return this.http.get<{ user: AuthUser }>(`${API_URL}/me`).pipe(
      tap((res) => this.currentUser.set(res.user)),
      catchError(() => {
        this.logout();
        return of(null);
      }),
    );
  }

  private handleAuthSuccess(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.currentUser.set(res.user);
  }

  private loadUserFromStorage(): AuthUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
