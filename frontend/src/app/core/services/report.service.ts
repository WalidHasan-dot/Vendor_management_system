import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private apiUrl = `${API_BASE_URL}/reports`;

    constructor(private http: HttpClient) { }

    downloadVendorReport(): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/vendors`, { responseType: 'blob' });
    }

    downloadRevenueReport(): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/revenue`, { responseType: 'blob' });
    }

    saveFile(blob: Blob, filename: string) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }
}
