import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class PaymentService {
    private apiUrl = `${API_BASE_URL}/payments`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    getForVendor(): Observable<any[]> {
        return this.http.get<{ data: any[] }>(`${this.apiUrl}/vendor`).pipe(
            map(res => res?.data ?? [])
        );
    }

    getById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    create(payment: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, payment);
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }

    getPayslipMetadata(id: string): Observable<any> {
        return this.http.get<{ data: any }>(`${this.apiUrl}/${id}/payslip`).pipe(
            map(res => res?.data ?? res)
        );
    }

    downloadPayslip(id: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/payslip`, { responseType: 'blob' });
    }

    markAsPaid(invoiceId: string): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${invoiceId}/mark-paid`, {});
    }
}
