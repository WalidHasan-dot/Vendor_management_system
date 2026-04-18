import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class InvoiceService {
    private apiUrl = `${API_BASE_URL}/invoices`;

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

    create(invoice: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, invoice);
    }

    upload(invoice: any, file: File): Observable<any> {
        const formData = new FormData();
        formData.append('invoice', JSON.stringify(invoice));
        formData.append('file', file);
        return this.http.post<any>(this.apiUrl, formData);
    }

    vendorSubmit(invoice: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/vendor-submit`, invoice);
    }

    update(id: string, invoice: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, invoice);
    }

    verify(id: string): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}/verify`, {});
    }

    approve(id: string): Observable<any> {
        return this.verify(id);
    }

    reject(id: string, note?: string): Observable<any> {
        let url = `${this.apiUrl}/${id}/reject`;
        if (note) {
            url += `?note=${encodeURIComponent(note)}`;
        }
        return this.http.post<any>(url, {});
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }

    download(id: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
    }
}
