import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private apiUrl = `${API_BASE_URL}/notifications`;

    constructor(private http: HttpClient) { }

    getMyNotifications(): Observable<any> {
        return this.http.get(`${this.apiUrl}/my`);
    }

    markAsRead(id: number): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/read`, {});
    }

    getUnreadCount(): Observable<any> {
        return this.http.get(`${this.apiUrl}/unread-count`);
    }
}
