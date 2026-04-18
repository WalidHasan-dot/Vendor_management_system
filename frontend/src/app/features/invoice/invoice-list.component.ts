import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvoiceService } from '../../core/services/invoice.service';
import { PaymentService } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import { RouterModule, Router } from '@angular/router';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="invoice-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">📑</span>
          </div>
          <div class="intel-text">
            <h1>Financial Stream</h1>
            <p>Managed view of accounts payable and strategic transactional history</p>
          </div>
        </div>
        <div class="financial-summary-module glass animate-slide-up" *ngIf="invoices.length > 0">
          <div class="summary-meta">
            <span class="label">Aggregate Liability</span>
            <span class="value">{{ getTotalDue() | currency }}</span>
          </div>
          <div class="module-glow"></div>
        </div>
      </div>

      <div class="search-engine glass animate-slide-up" *ngIf="invoices.length > 0">
        <div class="search-pill">
          <span class="pill-icon">🔍</span>
          <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="goToPage(1)" placeholder="Search by ID, PO ref, status...">
        </div>
        <span class="search-meta">Showing {{ paginated.length }} of {{ filtered.length }}</span>
      </div>

      <div class="content-viewport animate-fade-in">
        <div class="premium-card glass">
          <div class="viewport-table">
            <table class="intelligence-table" *ngIf="paginated.length > 0; else emptyState">
              <thead>
                <tr>
                  <th>Invoice Identity</th>
                  <th>Order Reference</th>
                  <th>Settlement Value</th>
                  <th>Issue Timestamp</th>
                  <th>Lifecycle Status</th>
                  <th *ngIf="authService.hasRole('FINANCE') || authService.hasRole('VENDOR')">Account Verification</th>
                  <th class="ops-head">Operations</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let invoice of paginated" class="sequence-row">
                  <td class="id-cell">
                    <div class="id-hash">#{{ invoice.id?.substring(0, 8)?.toUpperCase() || '-' }}</div>
                  </td>
                  <td class="ref-cell">
                    <span class="po-link">PO-{{ invoice.purchaseOrderId?.substring(0, 8)?.toUpperCase() || '-' }}</span>
                  </td>
                  <td class="amount-cell">
                    <span class="value-code">{{ invoice.amount | currency }}</span>
                  </td>
                  <td class="date-cell">
                    <span class="timestamp">{{ invoice.issueDate | date:'MMM d, yyyy' }}</span>
                  </td>
                  <td>
                    <span class="status-token" [ngClass]="invoice.status?.toLowerCase()">
                      {{ invoice.status }}
                    </span>
                  </td>
                  <td *ngIf="authService.hasRole('FINANCE') || authService.hasRole('VENDOR')">
                    <div class="verification-pill" *ngIf="['PENDING', 'SUBMITTED', 'INVOICE_SUBMITTED', 'INVOICED', 'APPROVED'].includes(invoice.status?.toUpperCase())">
                      <button class="btn-action paid" (click)="markInvoiceAsPaid(invoice)" title="Mark as Paid">
                        <span class="icon">💰</span> Paid
                      </button>
                      <button class="btn-action reject" (click)="rejectInvoiceWithNote(invoice)" title="Reject Invoice">
                        <span class="icon">✕</span> Reject
                      </button>
                    </div>
                    <div *ngIf="invoice.status === 'PAID'" class="state-verified">
                      <span class="indicator"></span> Verified Settlement
                    </div>
                    <div *ngIf="invoice.status === 'REJECTED'" class="state-rejected">
                      <span class="indicator"></span> Rejected
                      <div class="reject-note" *ngIf="invoice.rejectionNote">"{{ invoice.rejectionNote }}"</div>
                    </div>
                  </td>
                  <td class="operations-cell">
                    <button class="btn-execute view" [routerLink]="['/invoices', invoice.id, 'view']" title="View details">
                      <span class="icon">👁</span> View
                    </button>
                    <button class="btn-execute download" (click)="downloadInvoice(invoice)" *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE') || authService.hasRole('VENDOR')" title="Download invoice">
                      <span class="icon">⬇</span> Export
                    </button>
                    <button class="btn-execute pay" [routerLink]="['/invoices', invoice.id, 'pay']" *ngIf="(invoice.status === 'VERIFIED' || invoice.status === 'APPROVED') && authService.hasRole('FINANCE')">
                      <span class="icon">💳</span> Execute Settlement
                    </button>
                    <div *ngIf="invoice.status === 'PAID'" class="settled-state">
                      <span class="check">✓</span>
                      <span class="text">Fully Settled</span>
                      <a [routerLink]="['/payslip', invoice.paymentId]" class="btn-mini-payslip" title="View Settlement Slip" *ngIf="invoice.paymentId">
                        📄 Payslip
                      </a>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <div class="void-placeholder">
                <span class="void-icon">📑</span>
                <h3>Ledger Inactive</h3>
                <p>No financial documents have been synthesized for your record yet.</p>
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
    .invoice-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #10b981; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(16, 185, 129, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .financial-summary-module { position: relative; padding: 20px 32px; border-radius: 24px; background: rgba(30, 41, 59, 0.4); border: 1px solid rgba(255, 255, 255, 0.05); overflow: hidden; }
    .summary-meta { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 4px; }
    .summary-meta .label { font-size: 11px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 2px; }
    .summary-meta .value { font-size: 28px; font-weight: 950; color: #34d399; letter-spacing: -1.5px; }
    .module-glow { position: absolute; top: -50%; right: -20%; width: 100px; height: 100px; background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%); filter: blur(20px); }

    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(255, 255, 255, 0.02); }

    .id-hash { font-family: 'JetBrains Mono', monospace; font-weight: 900; color: #3b82f6; background: rgba(59, 130, 246, 0.1); padding: 6px 12px; border-radius: 10px; display: inline-block; font-size: 13px; }
    .po-link { font-weight: 900; color: #94a3b8; font-size: 14px; background: rgba(255,255,255,0.03); padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); }
    .value-code { font-family: 'JetBrains Mono', monospace; font-weight: 900; color: #f8fafc; font-size: 17px; }
    .timestamp { font-weight: 800; color: #64748b; }

    .status-token { padding: 8px 18px; border-radius: 14px; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 1px; border: 1px solid transparent; }
    .status-token.paid, .status-token.approved, .status-token.completed, .status-token.verified, .status-token.invoiced, .status-token.invoice_submitted { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.2); }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }
    .status-token.rejected { background: rgba(239, 68, 68, 0.1); color: #f87171; border-color: rgba(239, 68, 68, 0.2); }

    .btn-execute { background: #3b82f6; color: white; padding: 12px 24px; border-radius: 16px; border: none; font-weight: 900; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 10px; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 0 15px 30px -10px rgba(59, 130, 246, 0.5); }
    .btn-execute:hover { transform: translateY(-3px); background: #2563eb; box-shadow: 0 20px 40px -10px rgba(37, 99, 235, 0.6); }
    
    .verification-pill { display: flex; gap: 8px; align-items: center; }
    .btn-action { padding: 8px 16px; border-radius: 12px; border: none; font-weight: 800; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.3s; }
    .btn-action.paid { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
    .btn-action.paid:hover { background: #10b981; color: white; transform: translateY(-2px); }
    .btn-action.reject { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }
    .btn-action.reject:hover { background: #ef4444; color: white; transform: translateY(-2px); }
    
    .state-verified { font-size: 11px; font-weight: 950; color: #10b981; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 8px; }
    .state-verified .indicator { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 10px #10b981; }

    .state-rejected { font-size: 11px; font-weight: 950; color: #ef4444; text-transform: uppercase; letter-spacing: 1px; display: flex; flex-direction: column; gap: 4px; }
    .state-rejected .indicator { width: 6px; height: 6px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 10px #ef4444; }
    .reject-note { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: none; letter-spacing: 0; font-style: italic; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    
    .settled-state { display: flex; align-items: center; gap: 8px; color: #10b981; font-weight: 950; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
    .settled-state .check { font-size: 16px; }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { margin: 0; color: #f8fafc; font-size: 24px; font-weight: 900; letter-spacing: -1px; }
    .void-placeholder p { margin: 12px 0 0; color: #64748b; font-weight: 500; font-size: 16px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class InvoiceListComponent implements OnInit {
  invoices: any[] = [];
  searchQuery = '';
  currentPage = 1;
  pageSize = PAGE_SIZE;

  constructor(
    public authService: AuthService,
    private invoiceService: InvoiceService,
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef
  ) { }

  get filtered(): any[] {
    const q = (this.searchQuery || '').toLowerCase().trim();
    if (!q) return this.invoices;
    return this.invoices.filter(inv =>
      (inv.id && String(inv.id).toLowerCase().includes(q)) ||
      (inv.purchaseOrderId && String(inv.purchaseOrderId).toLowerCase().includes(q)) ||
      (inv.status && inv.status.toLowerCase().includes(q))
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
    this.loadInvoices();
  }

  loadInvoices() {
    const fetchObs = this.authService.hasRole('VENDOR') 
      ? this.invoiceService.getForVendor() 
      : this.invoiceService.getAll();

    fetchObs.subscribe(data => {
      this.invoices = Array.isArray(data) ? data : (data as any)?.data ?? [];
      this.currentPage = 1;
      this.cdr.detectChanges();
    });
  }

  getTotalDue(): number {
    return this.invoices
      .filter(i => i.status === 'PENDING' || i.status === 'SUBMITTED' || i.status === 'INVOICE_SUBMITTED' || i.status === 'INVOICED')
      .reduce((acc, curr) => acc + curr.amount, 0);
  }

  verifyInvoice(invoice: any) {
    if (confirm(`Verify invoice #${invoice.id?.substring(0, 8)}?`)) {
      this.invoiceService.verify(invoice.id).subscribe(() => {
        this.loadInvoices();
      });
    }
  }

  rejectInvoice(invoice: any) {
    this.rejectInvoiceWithNote(invoice);
  }

  rejectInvoiceWithNote(invoice: any) {
    const note = prompt(`Please provide a reason for rejecting invoice #${invoice.id?.substring(0, 8)}:`, "");
    if (note !== null) {
      this.invoiceService.reject(invoice.id, note).subscribe(() => {
        this.loadInvoices();
      });
    }
  }

  markInvoiceAsPaid(invoice: any) {
    if (confirm(`Confirm marking invoice #${invoice.id?.substring(0, 8)} as PAID? This will record the payment.`)) {
      this.paymentService.markAsPaid(invoice.id).subscribe(() => {
        alert('Invoice marked as paid successfully!');
        this.loadInvoices();
      });
    }
  }

  payInvoice(invoice: any) {
    if (confirm(`Confirm payment of ${invoice.amount} for invoice ${invoice.id.substring(0, 8)}?`)) {
      const payment = {
        invoiceId: invoice.id,
        amount: invoice.amount,
        paymentDate: new Date().toISOString(),
        method: 'CREDIT_CARD'
      };
      this.paymentService.create(payment).subscribe(() => {
        alert('Payment successful!');
        this.loadInvoices();
      });
    }
  }

  downloadInvoice(invoice: any) {
    this.invoiceService.download(invoice.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = invoice.invoiceFileUrl || `invoice-${invoice.id}`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
