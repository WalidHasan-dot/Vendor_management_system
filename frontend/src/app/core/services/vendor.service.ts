import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, shareReplay } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
    providedIn: 'root'
})
export class VendorService {
    private apiUrl = `${API_BASE_URL}/vendors`;
    private vendorsSubject = new BehaviorSubject<any[]>([]);

    // Public observable for components to subscribe to
    vendors$ = this.vendorsSubject.asObservable();
    private cache$: Observable<any[]> | null = null;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        if (!this.cache$) {
            this.cache$ = this.http.get<any[]>(this.apiUrl).pipe(
                tap(vendors => this.vendorsSubject.next(vendors)),
                shareReplay(1)
            );
        }
        return this.cache$;
    }

    // Centrally managed fetch to prevent duplicate logic
    fetchVendors(): void {
        this.getAll().subscribe({
            error: (err) => console.error('Error fetching vendors in service:', err)
        });
    }

    refresh(): void {
        this.cache$ = null;
        this.fetchVendors();
    }

    getById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    create(vendor: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, vendor).pipe(
            tap(() => this.refresh())
        );
    }

    update(id: string, vendor: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}`, vendor).pipe(
            tap(() => this.refresh())
        );
    }

    delete(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            tap(() => {
                const updated = this.vendorsSubject.value.filter(v => v.id !== id);
                this.vendorsSubject.next(updated);
                this.refresh();
            })
        );
    }

    getAllVendors(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    approveVendor(id: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/approve`, {}).pipe(
            tap(() => this.fetchVendors())
        );
    }

    rejectVendor(id: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/${id}/reject`, {}).pipe(
            tap(() => this.fetchVendors())
        );
    }

    getCategories(): Observable<any[]> {
        return this.http.get<any[]>(`${API_BASE_URL}/vendor-categories`);
    }

    rateVendor(vendorId: string, payload: { purchaseOrderId: string; rating: number; comment?: string }): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${vendorId}/ratings`, payload);
    }

    getVendorRatings(vendorId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${vendorId}/ratings`);
    }

    getSuggestions(purchaseOrderId?: string, categoryId?: number): Observable<any> {
        let params: any = {};
        if (purchaseOrderId) params.purchaseOrderId = purchaseOrderId;
        if (categoryId) params.categoryId = categoryId;
        return this.http.get<any>(`${this.apiUrl}/suggestions`, { params });
    }
}
