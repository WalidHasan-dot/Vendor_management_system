import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InvoiceService } from '../../core/services/invoice.service';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="po-document-page">
      <div class="document-container fade-in">
        
        <!-- LOADING SPINNER -->
        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
          <h2>Loading Document...</h2>
        </div>

        <!-- ERROR STATE -->
        <div *ngIf="errorMsg" class="error-slate">
          <h2>⚠️ Access Error</h2>
          <p>{{ errorMsg }}</p>
          <button class="btn-outline" routerLink="/invoices">Go Back</button>
        </div>

        <div *ngIf="invoice && !loading && !errorMsg" class="no-print" style="margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center;">
          <button class="btn-outline" [routerLink]="['/invoices']">← Back to Ledger</button>
          <div style="display: flex; gap: 12px;">
            <button class="btn-primary" (click)="downloadPdf()" [disabled]="downloading">
              {{ downloading ? 'Downloading...' : '📥 Download PDF' }}
            </button>
            <button class="btn-outline" (click)="printPage()">
              🖨️ Print
            </button>
          </div>
        </div>

        <div *ngIf="invoice && !loading && !errorMsg" class="paper-document">
          <div class="document-header">
            <div class="brand-section">
              <div class="brand-logo" style="background: #2563eb;">VMS</div>
              <div class="brand-text">
                <h1>Vendor Invoice</h1>
                <p>Official Fiscal Document</p>
              </div>
            </div>
            <div class="meta-section">
              <div class="meta-item">
                <span class="meta-label">Invoice Reference</span>
                <span class="meta-value font-mono">#{{ invoice.invoiceNumber || getShortId(invoice) }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Order Reference</span>
                <span class="meta-value font-mono">#{{ invoice.poNumber || 'N/A' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Date Issued</span>
                <span class="meta-value">{{ formatDate(invoice.issueDate || invoice.createdAt) }}</span>
              </div>
            </div>
          </div>

          <div class="document-body">
            <div class="info-grid" style="margin-bottom: 30px;">
              <div class="info-block">
                <h3>Order Info</h3>
                <p><strong>Vendor Name:</strong> {{ invoice.vendorName || 'Consolidated Partner' }}</p>
                <p><strong>System Status:</strong> <span class="status-badge" [class]="getStatusClass(invoice.status)">{{ invoice.status || 'UNKNOWN' }}</span></p>
              </div>
            </div>

            <!-- ITEMS TABLE -->
            <div class="table-container">
              <table class="document-table" *ngIf="getItems(invoice).length > 0; else noItems">
                <thead>
                  <tr>
                    <th>Product Details</th>
                    <th class="text-right">Quantity</th>
                    <th class="text-right">Unit Price</th>
                    <th class="text-right">Total Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of getItems(invoice)">
                    <td>
                      <div class="item-name">{{ item.productName || 'Line Item Fulfillment' }}</div>
                      <div class="item-desc">{{ item.productDescription }}</div>
                    </td>
                    <td class="text-right font-mono">{{ item.quantity || 0 }}</td>
                    <td class="text-right font-mono">{{ item.price || 0 | currency }}</td>
                    <td class="text-right font-mono highlight">{{ getSubTotal(item) | currency }}</td>
                  </tr>
                </tbody>
              </table>
              <ng-template #noItems>
                <div class="empty-state">No invoice line items found.</div>
              </ng-template>
            </div>

            <!-- TOTALS -->
            <div class="totals-section">
              <div class="totals-row">
                <span>Total Items:</span>
                <span class="font-mono">{{ invoice.totalQuantity || 0 }}</span>
              </div>
              <div class="totals-row grand-total">
                <span>Total Price:</span>
                <span class="font-mono text-emerald">{{ invoice.amount || 0 | currency }}</span>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .po-document-page {
      padding: 40px 20px;
      min-height: 100vh;
      background: #f8fafc;
      font-family: 'Inter', system-ui, sans-serif;
      display: flex;
      justify-content: center;
    }
    
    .document-container {
      width: 100%;
      max-width: 900px;
    }

    .paper-document {
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05);
      overflow: hidden;
    }

    .document-header {
      background: #ffffff;
      padding: 40px 48px;
      border-bottom: 2px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 20px;
    }

    .brand-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .brand-logo {
      width: 48px;
      height: 48px;
      color: white;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 10px;
      font-size: 16px;
      letter-spacing: 1px;
    }

    .brand-text h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
    }

    .brand-text p {
      margin: 4px 0 0;
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .meta-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
      text-align: right;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
    }

    .meta-label {
      font-size: 11px;
      text-transform: uppercase;
      color: #94a3b8;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 2px;
    }

    .meta-value {
      font-size: 16px;
      color: #334155;
      font-weight: 600;
    }
    
    .font-mono {
      font-family: 'JetBrains Mono', 'Courier New', monospace;
    }

    .document-body {
      padding: 48px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-bottom: 40px;
    }
    @media (max-width: 600px) {
      .info-grid { grid-template-columns: 1fr; gap: 24px; }
    }

    .info-block h3 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 8px;
    }

    .info-block p {
      margin: 8px 0;
      color: #475569;
      font-size: 15px;
      line-height: 1.5;
    }

    .info-block strong {
      color: #1e293b;
      font-weight: 600;
      display: inline-block;
      width: 130px;
    }

    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .status-badge.pending { background: #fef3c7; color: #d97706; }
    .status-badge.approved, .status-badge.completed, .status-badge.verified, .status-badge.paid { background: #d1fae5; color: #059669; }
    .status-badge.rejected { background: #fee2e2; color: #dc2626; }
    .status-badge.submitted { background: #e0e7ff; color: #4338ca; }

    .btn-primary {
      background: #2563eb;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-outline {
      border: 2px solid #e2e8f0;
      background: white;
      padding: 10px 20px;
      border-radius: 6px;
      color: #475569;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-outline:hover { background: #f8fafc; }

    .table-container {
      margin-bottom: 32px;
    }

    .document-table {
      width: 100%;
      border-collapse: collapse;
    }

    .document-table th {
      text-align: left;
      padding: 12px;
      border-bottom: 2px solid #e2e8f0;
      color: #64748b;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .document-table td {
      padding: 16px 12px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
      vertical-align: top;
    }

    .text-right { text-align: right !important; }
    
    .item-name {
      font-weight: 600;
      color: #0f172a;
      font-size: 15px;
      margin-bottom: 4px;
    }
    
    .item-desc {
      font-size: 13px;
      color: #64748b;
      line-height: 1.4;
    }

    .highlight {
      font-weight: 700;
      color: #0f172a;
    }

    .totals-section {
      width: 320px;
      margin-left: auto;
      background: #f8fafc;
      padding: 24px;
      border-radius: 8px;
    }

    .totals-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      color: #475569;
      font-size: 14px;
    }

    .totals-row:last-child {
      margin-bottom: 0;
    }

    .grand-total {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 2px solid #e2e8f0;
      font-size: 18px;
      font-weight: 800;
      color: #0f172a;
    }

    .text-emerald {
      color: #059669;
    }

    /* STATES */
    .loading-state, .error-slate {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
    }
    
    .loading-state h2 { color: #2563eb; margin-top: 16px; }
    .spinner {
      width: 40px; height: 40px;
      border: 4px solid #e0e7ff;
      border-top-color: #2563eb;
      border-radius: 50%;
      margin: 0 auto;
      animation: spin 1s linear infinite;
    }

    .error-slate h2 { color: #dc2626; margin-bottom: 12px; }
    .error-slate p { color: #64748b; margin-bottom: 24px; }

    .fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media print {
      app-sidebar, app-header, .ambient-glow, .no-print {
        display: none !important;
      }
      .po-document-page {
        padding: 0 !important;
        background: white !important;
      }
      .paper-document {
        box-shadow: none !important;
        border: none !important;
      }
    }
  `]
})
export class InvoiceDetailComponent implements OnInit {
  invoice: any;
  downloading = false;
  loading = true;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private invoiceService: InvoiceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (!id) {
        this.errorMsg = 'No Invoice ID provided in route.';
        this.loading = false;
        this.cdr.detectChanges();
        return;
    }

    this.invoiceService.getById(id).subscribe({
      next: (res) => {
        this.loading = false;
        const data = res && res.data ? res.data : (res ? res : null);
        if (data) {
            this.invoice = data;
        } else {
            this.errorMsg = 'Invoice details could not be parsed from server response.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Failed to fetch invoice details.';
        console.error('API Error:', err);
        this.cdr.detectChanges();
      }
    });
  }

  printPage() {
    window.print();
  }

  downloadPdf() {
    if (!this.invoice || !this.invoice.id) return;
    this.downloading = true;
    
    this.invoiceService.download(this.invoice.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice_${this.invoice.invoiceNumber || this.getShortId(this.invoice)}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.downloading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to download PDF', err);
        alert('Failed to download document from the server.');
        this.downloading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getShortId(obj: any): string {
    if (!obj || !obj.id) return 'UNKNOWN';
    return obj.id.toString().substring(0, 8).toUpperCase();
  }

  formatDate(dateVal: any): string {
    if (!dateVal) return 'N/A';
    try {
      let dateObj: Date;
      if (Array.isArray(dateVal)) {
        dateObj = new Date(dateVal[0], (dateVal[1] || 1) - 1, dateVal[2] || 1, dateVal[3] || 0, dateVal[4] || 0, dateVal[5] || 0);
      } else {
        dateObj = new Date(dateVal);
      }
      return isNaN(dateObj.getTime()) ? 'Invalid Date' : dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return 'Invalid Date';
    }
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    const s = status.toLowerCase();
    if (['pending'].includes(s)) return 'pending';
    if (['approved', 'completed', 'paid', 'verified'].includes(s)) return 'approved';
    if (['rejected'].includes(s)) return 'rejected';
    if (['submitted'].includes(s)) return 'submitted';
    return s;
  }

  getItems(invoice: any): any[] {
    if (!invoice || !invoice.items) return [];
    if (Array.isArray(invoice.items)) return invoice.items;
    return [invoice.items];
  }

  getSubTotal(item: any): number {
    if (!item) return 0;
    return (item.quantity || 1) * (item.price || 0);
  }
}
