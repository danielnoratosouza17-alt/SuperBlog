import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { environment } from '../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private messageService: MessageService
  ) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('access_token');
    if (token) {
      this.getCurrentUser().subscribe({
        next: (user) => this.currentUserSubject.next(user),
        error: () => this.logout()
      });
    }
  }

  login(credentials: LoginRequest): Observable<TokenResponse> {
    return this.http.post<{ data: TokenResponse }>(`${this.apiUrl}/login`, credentials)
      .pipe(
        map(response => response.data),
        tap(response => {
          this.setTokens(response);
          this.loadUserFromStorage();
        }),
        catchError(error => {
          this.messageService.add({
            severity: 'error',
            summary: 'Login Failed',
            detail: error.error?.error || 'Invalid credentials'
          });
          return throwError(() => error);
        })
      );
  }

  register(data: RegisterRequest): Observable<User> {
    return this.http.post<{ data: User }>(`${this.apiUrl}/register`, data)
      .pipe(
        map(response => response.data),
        tap(response => {
          this.messageService.add({
            severity: 'success',
            summary: 'Registration Successful',
            detail: 'Please login with your credentials'
          });
        }),
        catchError(error => {
          this.messageService.add({
            severity: 'error',
            summary: 'Registration Failed',
            detail: error.error?.error || 'Could not create account'
          });
          return throwError(() => error);
        })
      );
  }

  googleLogin(credential: string): Observable<TokenResponse> {
    return this.http.post<{ data: TokenResponse }>(`${this.apiUrl}/google`, { credential })
      .pipe(
        map(response => response.data),
        tap(response => {
          this.setTokens(response);
          this.loadUserFromStorage();
        }),
        catchError(error => {
          this.messageService.add({
            severity: 'error',
            summary: 'Google Login Failed',
            detail: error.error?.error || 'Could not authenticate with Google'
          });
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      next: () => this.clearSession(),
      error: () => this.clearSession()
    });
  }

  private clearSession(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/']);
    this.messageService.add({
      severity: 'success',
      summary: 'Logged Out',
      detail: 'You have been successfully logged out'
    });
  }

  refreshToken(): Observable<TokenResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    return this.http.post<{ data: TokenResponse }>(`${this.apiUrl}/refresh`, { refresh_token: refreshToken })
      .pipe(
        map(response => response.data),
        tap(response => this.setTokens(response)),
        catchError(error => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<{ data: User }>(`${environment.apiUrl}/users/me`)
      .pipe(
        tap(response => this.currentUserSubject.next(response.data)),
        map(response => response.data)
      );
  }

  updateProfile(data: Partial<User>): Observable<User> {
    return this.http.patch<{ data: User }>(`${environment.apiUrl}/users/me`, data)
      .pipe(
        tap(response => {
          this.currentUserSubject.next(response.data);
          this.messageService.add({
            severity: 'success',
            summary: 'Profile Updated',
            detail: 'Your profile has been updated successfully'
          });
        }),
        map(response => response.data),
        catchError(error => {
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: error.error?.error || 'Could not update profile'
          });
          return throwError(() => error);
        })
      );
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  private setTokens(tokens: TokenResponse): void {
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
  }
}
