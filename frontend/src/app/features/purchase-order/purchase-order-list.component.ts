import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { AuthService } from '../../core/services/auth.service';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-purchase-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="po-page">
      <div class="content-viewport">
        <div class="header-section animate-fade-in">
          <div class="title-intelligence">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">📦</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Procurement Stream</div>
              <h1>Requisition Register</h1>
              <p>Strategic management of global supply chain requisitions and fulfillment vectors</p>
            </div>
          </div>
          <button class="btn-execute animate-slide-up" routerLink="/purchase-orders/add" *ngIf="authService.hasRole('USER') || authService.hasRole('ADMIN')">
            <span class="plus">＋</span> Initiate Requisition
          </button>
        </div>

        <div class="search-engine glass animate-slide-up" *ngIf="purchaseOrders.length > 0">
          <div class="search-pill">
            <span class="pill-icon">🔍</span>
            <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="goToPage(1)" placeholder="Search by ID, vendor, status...">
          </div>
          <span class="search-meta">Showing {{ paginated.length }} of {{ filtered.length }}</span>
        </div>

        <div class="premium-card glass animate-slide-up">
          <div class="viewport-table">
            <table class="intelligence-table" *ngIf="paginated.length > 0; else emptyState">
              <thead>
                <tr>
                  <th>Order Identity</th>
                  <th>Supply Partner</th>
                  <th>Fiscal Allocation</th>
                  <th>Deadline</th>
                  <th>Operational Status</th>
                  <th>Originator</th>
                  <th class="ops-head">Operations</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let po of paginated" class="sequence-row">
                  <td class="id-cell">
                    <div class="id-hash">#{{ po.id?.substring(0, 8)?.toUpperCase() || '-' }}</div>
                  </td>
                  <td class="vendor-cell">
                    <span class="handle">{{ po.vendorName }}</span>
                  </td>
                  <td class="amount-cell">
                    <span class="value-code">{{ po.totalAmount | currency }}</span>
                  </td>
                  <td class="deadline-cell">
                    <span class="date-chip" [class.overdue]="isOverdue(po.requiredDate)">
                      {{ (po.requiredDate | date:'shortDate') || 'TBD' }}
                    </span>
                  </td>
                  <td>
                    <span class="status-token" [ngClass]="po.status?.toLowerCase()">
                      {{ formatStatus(po.status) }}
                    </span>
                  </td>
                  <td class="origin-cell">
                    <div class="origin-orb glass">
                      <span class="orb-initial">{{ po.createdByUsername?.[0].toUpperCase() || 'U' }}</span>
                      <span class="orb-handle">{{ po.createdByUsername }}</span>
                    </div>
                  </td>
                  <td class="operations-cell">
                    <button class="btn-op submit"
                            *ngIf="po.status === 'DRAFT' && (authService.hasRole('USER') || authService.hasRole('ADMIN'))"
                            (click)="submitPO(po)" title="Submit for Approval">Submit</button>

                    <button class="btn-op approve"
                            *ngIf="(po.status === 'SUBMITTED' || po.status === 'VENDOR_ASSIGNED' || po.status === 'REQUEST_SUBMITTED') && authService.hasRole('ADMIN')"
                            (click)="approvePO(po)" title="Approve">✓</button>
                    <button class="btn-op reject"
                            *ngIf="(po.status === 'SUBMITTED' || po.status === 'VENDOR_ASSIGNED' || po.status === 'REQUEST_SUBMITTED') && authService.hasRole('ADMIN')"
                            (click)="rejectPO(po)" title="Reject">✗</button>

                    <button class="btn-op approve"
                            *ngIf="authService.hasRole('VENDOR') && (po.status === 'APPROVED' || po.status === 'VENDOR_ASSIGNED')"
                            (click)="acceptAsVendor(po)" title="Accept Order">✓</button>
                    <button class="btn-op reject"
                            *ngIf="authService.hasRole('VENDOR') && (po.status === 'APPROVED' || po.status === 'VENDOR_ASSIGNED')"
                            (click)="rejectAsVendor(po)" title="Reject Order">✗</button>
                    <button class="btn-op approve"
                            *ngIf="authService.hasRole('VENDOR') && po.status === 'VENDOR_ACCEPTED'"
                            (click)="markDelivered(po)" title="Mark as Delivered">🚚</button>
                    <button class="btn-op submit"
                            *ngIf="authService.hasRole('VENDOR') && po.status === 'DELIVERED'"
                            [routerLink]="['/purchase-orders', po.id, 'invoice']" title="Create Invoice">Create Invoice</button>


                    <button class="btn-op view"
                            [routerLink]="['/purchase-orders', po.id]"
                            title="Inspect Detailed Specs">
                      <span class="symbol">👁</span>
                    </button>
                    <button class="btn-op submit"
                            *ngIf="!authService.hasRole('VENDOR')"
                            [routerLink]="['/purchase-orders', po.id, 'tracker']"
                            title="Track Status">
                      ▤
                    </button>
                    <button class="btn-op delete"
                            *ngIf="authService.hasRole('ADMIN')"
                            (click)="deletePO(po.id)"
                            title="Decommission Req">
                      <span class="symbol">🗑</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <div class="void-placeholder">
                <span class="void-icon">📋</span>
                <div class="void-text">
                  <h3>Registry Inactive</h3>
                  <p>No procurement requisitions have been logged in the active register yet.</p>
                </div>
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
    .po-page { padding: 0;
       padding-bottom: 96px;
        background: transparent;
         font-family: 'Outfit', sans-serif; }
    
    .content-viewport { max-width: 100% !important; padding: 0 !important; }

    .header-section { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 56px; gap: 32px; }
    
    .title-intelligence { display: flex; align-items: center; gap: 32px; }
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 40px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 18px; font-weight: 500; }
    .protocol-badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-radius: 10px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }

    .btn-execute { background: #3b82f6; color: white; border: none; padding: 16px 32px; border-radius: 20px; font-weight: 950; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.4); display: flex; align-items: center; gap: 12px; }
    .btn-execute:hover { background: #2563eb; transform: translateY(-5px); box-shadow: 0 25px 50px -10px rgba(59, 130, 246, 0.6); }
    .plus { font-size: 20px; font-weight: 400; }

    .premium-card { background: rgba(30, 41, 59, 0.4);
     backdrop-filter: blur(32px);
      border-radius: 40px;
       border: 1px solid rgba(255, 255, 255, 0.05);
        overflow: visible; box-shadow: 0 40px 100px -30px rgba(0,0,0,0.5); width: 100%; box-sizing: border-box; }
    .viewport-table { padding: 40px; padding-bottom: 56px; width: 100%; overflow-x: auto; overflow-y: visible; box-sizing: border-box; }

    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0 12px; }
    .intelligence-table th { padding: 12px 24px; text-align: left; font-size: 11px; font-weight: 950; color: #475569; text-transform: uppercase; letter-spacing: 2px; }
    .ops-head { text-align: right !important; }

    .sequence-row { background: rgba(15, 23, 42, 0.3); transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(30, 41, 59, 0.6); transform: scale(1.005) translateX(8px); }
    .sequence-row td { padding: 24px; border-top: 1px solid rgba(255, 255, 255, 0.03); border-bottom: 1px solid rgba(255, 255, 255, 0.03); }
    .sequence-row td:first-child { border-left: 1px solid rgba(255, 255, 255, 0.03); border-radius: 24px 0 0 24px; }
    .sequence-row td:last-child { border-right: 1px solid rgba(255, 255, 255, 0.03); border-radius: 0 24px 24px 0; }

    .id-hash { font-family: 'Inter', monospace; color: #3b82f6; font-weight: 800; font-size: 14px; background: rgba(59, 130, 246, 0.1); padding: 4px 12px; border-radius: 8px; display: inline-block; }
    .handle { color: #f8fafc; font-weight: 800; font-size: 16px; }
    .value-code { color: #34d399; font-weight: 900; font-size: 16px; font-family: 'Inter', sans-serif; }

    .status-token { padding: 6px 14px; border-radius: 10px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; display: inline-block; }
    .status-token.draft { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
    .status-token.submitted, .status-token.vendor_assigned, .status-token.request_submitted { background: rgba(99, 102, 241, 0.1); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.2); }
    .status-token.approved, .status-token.completed, .status-token.payment_completed, .status-token.vendor_accepted { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
    .status-token.rejected, .status-token.denied, .status-token.vendor_rejected { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }
    .status-token.delivered, .status-token.invoice_submitted { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }

    .origin-orb { display: flex; align-items: center; gap: 12px; padding: 6px 12px; background: rgba(255,255,255,0.03); border-radius: 12px; width: fit-content; }
    .orb-initial { width: 24px; height: 24px; background: #3b82f6; color: white; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; }
    .orb-handle { font-size: 14px; font-weight: 700; color: #94a3b8; }

    .operations-cell { text-align: right; }
    .btn-op { width: 40px; height: 40px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); background: rgba(255,255,255,0.03); color: #64748b; cursor: pointer; transition: all 0.3s; margin-left: 8px; font-size: 16px; }
    .btn-op:hover { background: rgba(255,255,255,0.1); color: white; transform: translateY(-3px); }
    .btn-op.view:hover { color: #3b82f6; border-color: #3b82f6; }
    .btn-op.delete:hover { color: #ef4444; border-color: #ef4444; }
    .btn-op.submit { width: auto; padding: 0 14px; font-size: 11px; font-weight: 900; }
    .btn-op.approve:hover { color: #10b981; border-color: #10b981; }
    .btn-op.reject:hover { color: #ef4444; border-color: #ef4444; }
    
    .date-chip { font-size: 13px; font-weight: 700; color: #94a3b8; padding: 4px 10px; background: rgba(255,255,255,0.03); border-radius: 8px; }
    .date-chip.overdue { color: #ef4444; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.15; }
    .void-text h3 { font-size: 24px; color: #475569; margin-bottom: 8px; }
    .void-text p { color: #334155; font-weight: 600; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class PurchaseOrderListComponent implements OnInit {
  purchaseOrders: any[] = [];
  searchQuery = '';
  currentPage = 1;
  pageSize = PAGE_SIZE;

  constructor(
    private poService: PurchaseOrderService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  formatStatus(status: string): string {
    if (!status) return 'UNKNOWN';
    const s = status.toUpperCase();
    if (s === 'APPROVED') return 'DONE';
    return s;
  }

  get filtered(): any[] {
    const q = (this.searchQuery || '').toLowerCase().trim();
    if (!q) return this.purchaseOrders;
    return this.purchaseOrders.filter(po =>
      (po.id && String(po.id).toLowerCase().includes(q)) ||
      (po.vendorName && po.vendorName.toLowerCase().includes(q)) ||
      (po.status && po.status.toLowerCase().includes(q)) ||
      (po.createdByUsername && po.createdByUsername.toLowerCase().includes(q))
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
    this.loadPOs();
  }

  loadPOs() {
    this.poService.getAll().subscribe(res => {
      // Robust extraction for both List<Dto> and ApiResponse<List<Dto>>
      const data = res && (res as any).data ? (res as any).data : res;
      this.purchaseOrders = Array.isArray(data) ? data : [];
      this.currentPage = 1;
      this.cdr.detectChanges();
    });
  }

  submitPO(po: any) {
    if (confirm('Submit this purchase order for approval?')) {
      this.poService.submit(po.id).subscribe(() => this.loadPOs());
    }
  }

  approvePO(po: any) {
    if (confirm('Approve this purchase order?')) {
      this.poService.approve(po.id).subscribe(() => this.loadPOs());
    }
  }

  rejectPO(po: any) {
    if (confirm('Reject this purchase order?')) {
      this.poService.reject(po.id).subscribe(() => this.loadPOs());
    }
  }

  deletePO(id: string) {
    if (confirm('Are you sure?')) {
      this.poService.delete(id).subscribe(() => this.loadPOs());
    }
  }

  acceptAsVendor(po: any) {
    if (!confirm('Accept this order?')) { return; }
    this.poService.acceptAsVendor(po.id).subscribe(() => this.loadPOs());
  }

  rejectAsVendor(po: any) {
    if (!confirm('Reject this order?')) { return; }
    this.poService.rejectAsVendor(po.id).subscribe(() => this.loadPOs());
  }

  markDelivered(po: any) {
    if (!confirm('Mark this order as DELIVERED?')) { return; }
    this.poService.markDeliveredByVendor(po.id).subscribe(() => this.loadPOs());
  }

  isOverdue(dateStr: string): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }
}
