import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isPublicAuthRequest = /\/auth\/(login|register)(\?|$)/.test(request.url);
  const targetsApi = request.url.startsWith(environment.apiUrl.replace(/\/+$/, ''));
  if (!auth.token || !targetsApi || isPublicAuthRequest) return next(request);

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } })).pipe(
    catchError(error => {
      if (error.status === 401) {
        auth.signOut();
        void router.navigateByUrl('/connexion', { replaceUrl: true });
      }
      return throwError(() => error);
    }),
  );
};