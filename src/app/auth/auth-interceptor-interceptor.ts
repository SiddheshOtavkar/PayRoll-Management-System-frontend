import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../services/token-service';

export const authInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const token = tokenService.getToken();

  // ✅ Skip adding Authorization header for public APIs
  if (
    req.url.includes('/login') ||
    req.url.includes('/register') ||
    req.url.includes('/forgot-password') ||
    req.url.includes('/otp-verify')
  ) {
    return next(req);
  }

  // ✅ Add JWT only for protected APIs
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(req);
};
