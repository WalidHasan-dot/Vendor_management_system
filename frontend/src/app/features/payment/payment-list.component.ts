import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { RouterModule } from '@angular/router';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="payment-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">💸</span>
          </div>
          <div class="intel-text">
            <h1>Settlement Ledger</h1>
            <p>Verified transaction history and strategic financial disbursements directory</p>
          </div>
        </div>
        <div class="stats-overview-module glass animate-slide-up" *ngIf="payments.length > 0">
          <div class="stat-meta">
            <span class="label">Aggregate Disbursement</span>
            <span class="value">{{ getTotalPayments() | currency }}</span>
          </div>
          <div class="module-glow"></div>
        </div>
      </div>

      <div class="search-engine glass animate-slide-up" *ngIf="payments.length > 0">
        <div class="search-pill">
          <span class="pill-icon">🔍</span>
          <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="goToPage(1)" placeholder="Search by ID, invoice ref, method...">
        </div>
        <span class="search-meta">Showing {{ paginated.length }} of {{ filtered.length }}</span>
      </div>

      <div class="content-viewport animate-fade-in">
        <div class="premium-card glass">
          <div class="viewport-table">
            <table class="intelligence-table" *ngIf="paginated.length > 0; else emptyState">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Purchase Order</th>
                  <th>Invoice</th>
                  <th>Payment Status</th>
                  <th>Payment Date</th>
                  <th>Payslip</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let payment of paginated" class="sequence-row">
                  <td>
                    <span class="value-code">{{ payment.vendorName || '-' }}</span>
                  </td>
                  <td>
                    <span class="invoice-tag">PO-{{ payment.purchaseOrderId?.substring(0, 6)?.toUpperCase() || '-' }}</span>
                  </td>
                  <td>
                    <span class="invoice-tag">INV-{{ payment.invoiceId?.substring(0, 6)?.toUpperCase() || '-' }}</span>
                  </td>
                  <td>
                    <span class="protocol-token">{{ payment.paymentStatus || 'PAID' }}</span>
                  </td>
                  <td class="time-cell">
                    <div class="temporal-meta">
                      <span class="date">{{ payment.paymentDate | date:'mediumDate' }}</span>
                      <span class="hour">{{ payment.paymentDate | date:'shortTime' }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="payslip-actions" *ngIf="(authService.hasRole('FINANCE') || authService.hasRole('ADMIN') || authService.hasRole('VENDOR')) && payment.id">
                      <a [routerLink]="['/payslip', payment.id]" class="btn-execute mini-view" title="View Payment Payslip">
                        <span class="icon">👁</span> View Slip
                      </a>
                    </div>
                    <span *ngIf="!payment.id" class="text-muted">N/A</span>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <div class="void-placeholder">
                <span class="void-icon">💸</span>
                <h3>Zero Transactions</h3>
                <p>No verified payments found in the active financial ledger.</p>
              </div>
            </ng-template>
          </div>
          <div class="pagination-bar" *ngIf="totalPages > 1">
            <button class="btn-page" [disabled]="currentPage <= 1" (click)="goToPage(currentPage - 1)">← Prev</button>
            <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
            <button class="btn-page" [disabled]="currentPage >= totalPages" (click)="goToPage(currentPage + 1)">Next →</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-engine { display: flex; align-items: center; gap: 24px; margin-bottom: 24px; flex-wrap: wrap; }
    .search-pill { display: flex; align-items: center; gap: 12px; padding: 12px 20px; background: rgba(15, 23, 42, 0.3); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; flex: 1; min-width: 260px; }
    .search-pill input { background: transparent; border: none; color: white; width: 100%; font-size: 14px; outline: none; }
    .search-pill input::placeholder { color: #475569; }
    .pill-icon { font-size: 18px; opacity: 0.7; }
    .search-meta { font-size: 12px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
    .pagination-bar { display: flex; align-items: center; justify-content: center; gap: 24px; padding: 24px 0 0; margin-top: 24px; border-top: 1px solid rgba(255,255,255,0.05); }
    .btn-page { padding: 10px 20px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #94a3b8; font-weight: 800; font-size: 13px; cursor: pointer; transition: all 0.3s; }
    .btn-page:hover:not(:disabled) { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-color: rgba(59, 130, 246, 0.2); }
    .btn-page:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-info { font-size: 13px; font-weight: 700; color: #64748b; }
    .payment-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #f59e0b; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(245, 158, 11, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .stats-overview-module { position: relative; padding: 20px 32px; border-radius: 24px; background: rgba(30, 41, 59, 0.4); border: 1px solid rgba(255, 255, 255, 0.05); overflow: hidden; }
    .stat-meta { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 4px; }
    .stat-meta .label { font-size: 11px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 2px; }
    .stat-meta .value { font-size: 28px; font-weight: 950; color: #10b981; letter-spacing: -1.5px; }
    .module-glow { position: absolute; top: -50%; right: -20%; width: 100px; height: 100px; background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%); filter: blur(20px); }

    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(255, 255, 255, 0.02); }

    .hash-code { font-family: 'JetBrains Mono', monospace; font-weight: 900; color: #3b82f6; background: rgba(59, 130, 246, 0.1); padding: 6px 12px; border-radius: 10px; display: inline-block; font-size: 13px; }
    .invoice-tag { font-weight: 900; color: #94a3b8; font-size: 14px; background: rgba(255,255,255,0.03); padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); }
    .value-code { font-family: 'JetBrains Mono', monospace; font-weight: 900; color: #f8fafc; font-size: 17px; }

    .temporal-meta { display: flex; flex-direction: column; gap: 2px; }
    .temporal-meta .date { font-weight: 800; color: #cbd5e1; font-size: 14px; }
    .temporal-meta .hour { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; }

    .protocol-token { padding: 6px 14px; background: rgba(255,255,255,0.05); color: #cbd5e1; border-radius: 10px; font-size: 11px; font-weight: 900; border: 1px solid rgba(255,255,255,0.1); text-transform: uppercase; letter-spacing: 1px; }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { margin: 0; color: #f8fafc; font-size: 24px; font-weight: 900; letter-spacing: -1px; }
    .void-placeholder p { margin: 12px 0 0; color: #64748b; font-weight: 500; font-size: 16px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
    .btn-execute { background: #3b82f6; color: white; padding: 10px 18px; border-radius: 12px; border: none; font-weight: 850; font-size: 11px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.3s; text-decoration: none; text-transform: uppercase; }
    .btn-execute:hover { transform: translateY(-2px); background: #2563eb; }
    .btn-execute.mini-view { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }
    .text-muted { color: #64748b; font-size: 13px; font-weight: 600; }
  `]
})
export class PaymentListComponent implements OnInit {
  payments: any[] = [];
  searchQuery = '';
  currentPage = 1;
  pageSize = PAGE_SIZE;

  constructor(
    private paymentService: PaymentService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  downloadPdf(id: string) {
    this.paymentService.downloadPayslip(id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payslip_${id.substring(0, 8)}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    });
  }

  get filtered(): any[] {
    const q = (this.searchQuery || '').toLowerCase().trim();
    if (!q) return this.payments;
    return this.payments.filter(p =>
      (p.id && String(p.id).toLowerCase().includes(q)) ||
      (p.invoiceId && String(p.invoiceId).toLowerCase().includes(q)) ||
      (p.method && String(p.method).toLowerCase().includes(q))
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }

  get paginated(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  goToPage(page: number) {
    this.currentPage = Math.max(1, Math.min(page, this.totalPages));
  }

  ngOnInit() {
    const obs = this.authService.hasRole('VENDOR') && !this.authService.hasRole('ADMIN')
      ? this.paymentService.getForVendor()
      : this.paymentService.getAll();
    obs.subscribe(data => {
      this.payments = Array.isArray(data) ? data : (data as any)?.data ?? [];
      this.currentPage = 1;
      this.cdr.detectChanges();
    });
  }

  getTotalPayments(): number {
    return this.payments.reduce((acc, curr) => acc + curr.amount, 0);
  }
}
