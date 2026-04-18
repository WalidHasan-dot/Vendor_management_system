import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, throwError, switchMap } from 'rxjs';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401 && !req.url.includes('auth/signin') && !req.url.includes('auth/refreshtoken')) {
                const currentUser = authService.currentUserValue;
                if (currentUser && currentUser.refreshToken) {
                    return authService.refreshToken(currentUser.refreshToken).pipe(
                        switchMap((response: any) => {
                            currentUser.token = response.accessToken;
                            localStorage.setItem('currentUser', JSON.stringify(currentUser));

                            const newReq = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${response.accessToken}`
                                }
                            });
                            return next(newReq);
                        }),
                        catchError((err) => {
                            authService.logout();
                            router.navigate(['/auth/login']);
                            return throwError(() => err);
                        })
                    );
                }
                authService.logout();
                router.navigate(['/auth/login']);
            }
            return throwError(() => error);
        })
    );
};
