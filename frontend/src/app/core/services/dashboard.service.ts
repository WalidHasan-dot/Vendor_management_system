import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = `${API_BASE_URL}/dashboard`;

    constructor(private http: HttpClient) { }

    getAdminStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/admin`);
    }

    getVendorStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/vendor`);
    }

    getRevenueChart(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/finance/revenue-chart`);
    }

    getFinanceStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/finance`);
    }

    getUserStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/user`);
    }
}
