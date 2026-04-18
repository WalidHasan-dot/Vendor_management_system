import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class PurchaseOrderService {
    private apiUrl = `${API_BASE_URL}/purchase-orders`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    adminGetAll(): Observable<any> {
        return this.http.get<any>(`${API_BASE_URL}/purchase-orders/admin/all`);
    }

    adminCreate(po: any): Observable<any> {
        return this.http.post<any>(`${API_BASE_URL}/admin/purchase-orders`, po);
    }

    getById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    getTimeline(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}/timeline`);
    }

    create(po: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, po);
    }

    update(id: string, po: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, po);
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }

    submit(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/submit`, {});
    }

    approve(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/approve`, {});
    }

    reject(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/reject`, {});
    }

    assignVendor(id: string, vendorId: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/assign-vendor?vendorId=${vendorId}`, {});
    }

    createRequest(request: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/requests`, request);
    }

    confirmDelivery(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/confirm-delivery`, {});
    }

    markDeliveredByVendor(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/mark-delivered`, {});
    }

    acceptAsVendor(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/vendor-accept`, {});
    }

    rejectAsVendor(id: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${id}/vendor-reject`, {});
    }
}
