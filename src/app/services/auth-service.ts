import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from './token-service';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = 'http://localhost:8081/api/auth';

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private router: Router
  ) {}

  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials, { responseType: 'text' }).pipe(
      tap((token: string) => {
        this.tokenService.setToken(token);
        const role = this.tokenService.getRole();
        this.redirectByRole(role);
      })
    );
  }

  register(data: any) {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  logout() {
    this.tokenService.clearToken();
    this.router.navigate(['/login']);
  }

  resetPassword(email: string, newPassword: string): Observable<string> {
    return this.http.put(
      `${this.baseUrl}/forgot-password`,
      { email, newPassword },
      { responseType: 'text' }
    );
  }

  redirectByRole(role: string) {
    switch (role) {
      case 'ROLE_SYSTEM_ADMIN':
        this.router.navigate(['/dashboard/system-admin']);
        break;
      case 'ROLE_BANK_ADMIN':
        this.router.navigate(['/dashboard/bank-admin']);
        break;
      case 'ROLE_ORG_ADMIN':
        this.router.navigate(['/dashboard/org-admin']);
        break;
      case 'ROLE_ORG_EMPLOYEE':
        this.router.navigate(['/dashboard/employee']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}

// pipe() = “pass the API response through a set of steps.”

// tap() = “do something with the response, but don’t change it.”
