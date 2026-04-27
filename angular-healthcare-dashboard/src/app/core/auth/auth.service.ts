import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

export type UserRole = 'admin' | 'doctor' | 'patient';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'hc_token';
  private readonly REFRESH_KEY = 'hc_refresh';
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.loadUser());

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.currentUser;
  }

  get userRole(): UserRole | null {
    return this.currentUser?.role ?? null;
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>('/api/auth/login', { email, password }).pipe(
      tap(user => this.setUser(user)),
      catchError(err => throwError(() => new Error(err.error?.message || 'Login failed')))
    );
  }

  refreshToken(): Observable<{ token: string }> {
    const refreshToken = localStorage.getItem(this.REFRESH_KEY);
    return this.http.post<{ token: string }>('/api/auth/refresh', { refreshToken }).pipe(
      tap(({ token }) => {
        const user = this.currentUser;
        if (user) this.setUser({ ...user, token });
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  hasRole(role: UserRole | UserRole[]): boolean {
    const userRole = this.userRole;
    if (!userRole) return false;
    return Array.isArray(role) ? role.includes(userRole) : userRole === role;
  }

  private setUser(user: AuthUser): void {
    localStorage.setItem(this.TOKEN_KEY, user.token);
    localStorage.setItem(this.REFRESH_KEY, user.refreshToken);
    this.currentUserSubject.next(user);
  }

  private loadUser(): AuthUser | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) return null;
      return payload.user;
    } catch {
      return null;
    }
  }
}
