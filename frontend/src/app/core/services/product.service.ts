import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${API_BASE_URL}/products`;
  private productsSubject = new BehaviorSubject<any[]>([]);
  products$ = this.productsSubject.asObservable();
  private currentVendorId: string | null = null;

  constructor(private http: HttpClient) {}

  // ✅ No cache — always fetches fresh
  getByVendor(vendorId: string): Observable<any[]> {
    this.currentVendorId = vendorId;
    return this.http.get<any[]>(`${this.apiUrl}/vendor/${vendorId}`).pipe(
      tap(products => this.productsSubject.next(products))
    );
  }

  getAll(): Observable<any[]> {
    this.currentVendorId = null;
    return this.http.get<any[]>(this.apiUrl).pipe(
      tap(products => this.productsSubject.next(products))
    );
  }

  refresh(): void {
    const req$ = this.currentVendorId
      ? this.http.get<any[]>(`${this.apiUrl}/vendor/${this.currentVendorId}`)
      : this.http.get<any[]>(this.apiUrl);
    req$.pipe(tap(products => this.productsSubject.next(products))).subscribe();
  }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  create(product: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, product).pipe(
      tap(() => this.refresh())
    );
  }

  update(id: string, product: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, product).pipe(
      tap(() => this.refresh())
    );
  }

  delete(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const updated = this.productsSubject.value.filter(p => p.id !== id);
        this.productsSubject.next(updated);
        this.refresh();
      })
    );
  }
}