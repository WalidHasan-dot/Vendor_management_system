import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${API_BASE_URL}/users`;
    private adminApiUrl = `${API_BASE_URL}/admin/users`;
    private usersSubject = new BehaviorSubject<any[]>([]);
    users$ = this.usersSubject.asObservable();

    constructor(private http: HttpClient) { }

    getAllUsers(): Observable<any[]> {
        return this.http.get<any[]>(this.adminApiUrl).pipe(
            tap(users => this.usersSubject.next(users))
        );
    }

    fetchUsers(): void {
        this.getAllUsers().subscribe({
            error: (err) => console.error('Error fetching users:', err)
        });
    }

    getPendingUsers(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/pending`);
    }

    approveUser(id: string): Observable<any> {
        return this.http.put(`${this.adminApiUrl}/${id}/approve`, {}).pipe(
            tap(() => this.fetchUsers())
        );
    }

    rejectUser(id: string): Observable<any> {
        return this.http.put(`${this.adminApiUrl}/${id}/reject`, {}).pipe(
            tap(() => this.fetchUsers())
        );
    }

    deleteUser(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`).pipe(
            tap(() => this.fetchUsers())
        );
    }
}
