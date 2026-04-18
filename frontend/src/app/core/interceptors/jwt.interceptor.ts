import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const currentUser = authService.currentUserValue;

  // Attach access token
  if (currentUser && currentUser.token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${currentUser.token}`
      }
    });
  }

  return next(req).pipe(

    catchError(error => {

      if (error.status === 401) {

        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          authService.logout();
          return throwError(() => error);
        }

        return authService.refreshToken(refreshToken).pipe(

          switchMap((res: any) => {

            const user = authService.currentUserValue;

            // backend returns accessToken
            user.token = res.accessToken;

            localStorage.setItem('currentUser', JSON.stringify(user));

            const cloned = req.clone({
              setHeaders: {
                Authorization: `Bearer ${res.accessToken}`
              }
            });

            return next(cloned);
          }),

          catchError(err => {
            authService.logout();
            return throwError(() => err);
          })

        );
      }

      return throwError(() => error);

    })
  );
};