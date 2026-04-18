import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${API_BASE_URL}/auth`;
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;

  constructor(private http: HttpClient) {
    this.currentUserSubject = new BehaviorSubject<any>(JSON.parse(localStorage.getItem('currentUser') || '{}'));
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): any {
    return this.currentUserSubject.value;
  }

login(username: string, password: string): Observable<any> {
  return this.http.post<any>(`${this.apiUrl}/signin`, { username, password })
    .pipe(map(user => {
      if (user && user.token) {
        localStorage.setItem('refreshToken', user.refreshToken);

        if (!user.userRole && user.roles && user.roles.length) {
          user.userRole = this.normalizePrimaryRole(user.roles);
        }

        // ✅ Extract vendorId from JWT claims
        try {
          const tokenPayload = JSON.parse(atob(user.token.split('.')[1]));
          user.vendorId = tokenPayload.vendorId ?? null;
        } catch (e) {
          user.vendorId = null;
        }

        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }
      return user;
    }));
}

 logout() {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('refreshToken');
  this.currentUserSubject.next({});
  // ✅ Clear stale product state on logout
  window.location.href = 'auth/login'; // forces full app reload, clears all service state
}

  register(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/signup`, user);
  }

  vendorRegister(vendor: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/vendor-register`, vendor);
  }

  refreshToken(token: string) {
    return this.http.post<any>(`${this.apiUrl}/refreshtoken`, {
      refreshToken: token
    });
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value && !!this.currentUserSubject.value.token;
  }

  private normalizePrimaryRole(roles: any[]): string {
    if (!roles || !roles.length) {
      return '';
    }
    const raw = roles[0];
    const asString = typeof raw === 'string' ? raw : (raw.name || '');
    return asString.replace('ROLE_', '').toUpperCase();
  }

  hasRole(role: string | string[]): boolean {
    const user = this.currentUserValue;
    if (!user || (!user.roles && !user.userRole)) return false;

    const userRoles = user.roles || [];
    const singleRole = user.userRole;

    const checkRole = (r: string) =>
      userRoles.includes(r) || userRoles.includes('ROLE_' + r) || singleRole === r;

    if (Array.isArray(role)) {
      return role.some(r => checkRole(r));
    }
    return checkRole(role);
  }
}
