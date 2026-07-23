import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../env/env';
import { LoginCredentials, AuthApiResponse } from '../models/auth.model';
import { ApiResponse } from '../models/api-response.model';
import {} from './Order.service';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;
  isAuthenticated = signal<boolean>(!!localStorage.getItem('authToken'));
  login(credentials: LoginCredentials): Observable<ApiResponse<AuthApiResponse>> {
    return this.http.post<ApiResponse<AuthApiResponse>>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response) => {
        if (response.success && response.data) {
          localStorage.setItem('authToken', response.data.token);
          localStorage.setItem('userRole', response.data.role); 
          this.isAuthenticated.set(true);
        }
      }),
    );
  }
  logout(): void {
    this.isAuthenticated.set(false);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
  }
}
