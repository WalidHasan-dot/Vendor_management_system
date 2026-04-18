import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class PurchaseRequestService {
    private apiUrl = `${API_BASE_URL}`;

    constructor(private http: HttpClient) { }

    // User submits purchase request
    submitRequest(request: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/purchase-requests`, request);
    }

    // User sees their requests
    getMyRequests(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/purchase-requests/my`);
    }

    // Admin APIs
    getAllPending(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/admin/purchase-requests`);
    }

    approve(id: string, approvalData: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/admin/purchase-requests/${id}/approve`, approvalData);
    }

    deny(id: string): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/admin/purchase-requests/${id}/deny`, {});
    }

    // User Dashboard APIs
    getDashboardSummary(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/user/dashboard-summary`);
    }

    getCompletedOrders(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/user/completed-orders`);
    }

    rateVendor(ratingData: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/vendor-ratings`, ratingData);
    }
}
