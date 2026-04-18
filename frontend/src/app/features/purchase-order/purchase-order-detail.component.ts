import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { VendorService } from '../../core/services/vendor.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-purchase-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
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
          <button class="btn-outline" routerLink="/purchase-orders">Go Back</button>
        </div>

        <!-- MAIN CONTENT (DOCUMENT) -->
        <div *ngIf="purchaseOrder && !loading && !errorMsg" class="paper-document">
          <div class="document-header">
            <div class="brand-section">
              <div class="brand-logo">VMS</div>
              <div class="brand-text">
                <h1>Purchase Order</h1>
                <p>Original Requisition Spec</p>
              </div>
            </div>
            <div class="meta-section">
              <div class="meta-item">
                <span class="meta-label">Order Reference</span>
                <span class="meta-value font-mono">#{{ getShortId(purchaseOrder) }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Date Issued</span>
                <span class="meta-value">{{ formatDate(purchaseOrder.createdAt) }}</span>
              </div>
            </div>
          </div>

          <div class="document-body">
            <div class="info-grid">
              <div class="info-block">
                <h3>Order Info</h3>
                <p><strong>Placed By:</strong> Admin</p>
                <p><strong>System Status:</strong> <span class="status-badge" [class]="getStatusClass(purchaseOrder.status)">{{ purchaseOrder.status || 'UNKNOWN' }}</span></p>
                <p><strong>Supply Partner:</strong> {{ purchaseOrder.vendorName || 'Unassigned' }}</p>
              </div>
              
              <div class="info-block">
                <h3>Delivery Specs</h3>
                <p><strong>Destination:</strong> {{ purchaseOrder.deliveryType || 'User / Admin' }}</p>
                <p><strong>Deadline:</strong> {{ formatDate(purchaseOrder.requiredDate) }}</p>
              </div>
            </div>

            <!-- ADMIN ACTION (ONLY FOR ADMIN) -->
            <div class="admin-panel" *ngIf="authService.hasRole('ADMIN') && (purchaseOrder.status === 'SUBMITTED' || purchaseOrder.status === 'DRAFT')">
              <h4>Assign Vendor Proxy</h4>
              <div class="assign-row">
                <select [(ngModel)]="selectedVendorId" class="select-input">
                  <option value="">Select a vendor...</option>
                  <option *ngFor="let v of vendors" [value]="v.id">{{ v.companyName }}</option>
                </select>
                <button class="btn-primary" (click)="assignVendor()" [disabled]="!selectedVendorId || assigning">
                  {{ assigning ? 'Assigning...' : 'Assign Vendor' }}
                </button>
              </div>
            </div>

            <!-- ITEMS TABLE -->
            <div class="table-container">
              <table class="document-table" *ngIf="getItems(purchaseOrder).length > 0; else noItems">
                <thead>
                  <tr>
                    <th>Product Details</th>
                    <th class="text-right">Quantity</th>
                    <th class="text-right">Unit Price</th>
                    <th class="text-right">Total Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of getItems(purchaseOrder)">
                    <td>
                      <div class="item-name">{{ item.productName || 'Unknown Product' }}</div>
                      <div class="item-desc">{{ item.productDescription }}</div>
                    </td>
                    <td class="text-right font-mono">{{ item.quantity || 0 }}</td>
                    <td class="text-right font-mono">{{ item.price || 0 | currency }}</td>
                    <td class="text-right font-mono highlight">{{ getSubTotal(item) | currency }}</td>
                  </tr>
                </tbody>
              </table>
              <ng-template #noItems>
                <div class="empty-state">No order items specified.</div>
              </ng-template>
            </div>

            <!-- TOTALS -->
            <div class="totals-section">
              <div class="totals-row">
                <span>Total Items:</span>
                <span class="font-mono">{{ purchaseOrder.totalQuantity || 0 }}</span>
              </div>
              <div class="totals-row grand-total">
                <span>Grand Total:</span>
                <span class="font-mono text-emerald">{{ purchaseOrder.totalAmount || 0 | currency }}</span>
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
      background: #2563eb;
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
    .status-badge.approved, .status-badge.completed, .status-badge.vendor_accepted, .status-badge.delivered { background: #d1fae5; color: #059669; }
    .status-badge.rejected, .status-badge.vendor_rejected { background: #fee2e2; color: #dc2626; }
    .status-badge.submitted { background: #e0e7ff; color: #4338ca; }

    .admin-panel {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 40px;
    }
    .admin-panel h4 {
      margin: 0 0 12px 0;
      color: #0f172a;
      font-size: 15px;
    }
    .assign-row {
      display: flex;
      gap: 12px;
    }
    .select-input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 15px;
      background: white;
      outline: none;
    }
    .select-input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
    }
    .btn-primary {
      background: #2563eb;
      color: white;
      border: none;
      padding: 0 24px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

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

    .empty-state {
      padding: 32px;
      text-align: center;
      color: #94a3b8;
      font-style: italic;
      background: #f8fafc;
      border-radius: 8px;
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
    .btn-outline {
      border: 2px solid #e2e8f0;
      background: transparent;
      padding: 10px 20px;
      border-radius: 6px;
      color: #475569;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-outline:hover { background: #f8fafc; }

    .fade-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class PurchaseOrderDetailComponent implements OnInit {
  purchaseOrder: any;
  vendors: any[] = [];
  selectedVendorId = '';
  assigning = false;
  loading = true;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private poService: PurchaseOrderService,
    private vendorService: VendorService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
        this.errorMsg = 'No Order ID provided in route.';
        this.loading = false;
        this.cdr.detectChanges();
        return;
    }

    this.poService.getById(id).subscribe({
      next: (res) => {
        this.loading = false;
        // Robust data extraction
        const po = res && res.data ? res.data : (res ? res : null);
        if (po) {
            this.purchaseOrder = po;
            if (po.vendorId) this.selectedVendorId = po.vendorId;
        } else {
            this.errorMsg = 'Order details could not be parsed from server response.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Failed to fetch order details. You may not have access or the server encountered an error.';
        console.error('API Error:', err);
        this.cdr.detectChanges();
      }
    });

    if (this.authService.hasRole('ADMIN')) {
      this.vendorService.getAll().subscribe(res => {
          const vendors = res && (res as any).data ? (res as any).data : (res ? res : []);
          this.vendors = vendors;
          this.cdr.detectChanges();
      });
    }
  }

  assignVendor() {
    if (!this.selectedVendorId || !this.purchaseOrder?.id) return;
    this.assigning = true;
    this.poService.assignVendor(this.purchaseOrder.id, this.selectedVendorId).subscribe({
      next: (res) => {
        const po = res && (res as any).data ? (res as any).data : res;
        this.purchaseOrder = po;
        this.assigning = false;
        alert('Operational Vector Updated: Vendor assigned successfully.');
      },
      error: () => this.assigning = false
    });
  }

  getShortId(po: any): string {
    if (!po || !po.id) return '';
    return po.id.toString().substring(0, 8).toUpperCase();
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
    if (['approved', 'completed', 'vendor_accepted', 'delivered'].includes(s)) return 'approved';
    if (['rejected', 'vendor_rejected'].includes(s)) return 'rejected';
    if (['submitted'].includes(s)) return 'submitted';
    return s;
  }

  getSubTotal(item: any): number {
    if (!item) return 0;
    return (item.quantity || 0) * (item.price || 0);
  }

  getItems(po: any): any[] {
    if (!po || !po.items) return [];
    if (Array.isArray(po.items)) return po.items;
    return [po.items];
  }
}

