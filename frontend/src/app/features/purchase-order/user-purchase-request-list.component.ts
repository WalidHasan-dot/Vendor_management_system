import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseRequestService } from '../../core/services/purchase-request.service';

@Component({
  selector: 'app-user-purchase-request-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page-container animate-fade-in">
      <div class="header-section">
        <div class="title-block">
          <div class="icon-orb">🛒</div>
          <div>
            <h1>My Purchase Requests</h1>
            <p>Track and manage your procurement submissions</p>
          </div>
        </div>
        <button class="btn-primary" (click)="openAddModal()">
          <span class="icon">＋</span> Add Purchase Request
        </button>
      </div>

      <div class="filter-bar glass">
        <div class="search-box">
          <span class="icon">🔍</span>
          <input type="text" [(ngModel)]="searchTerm" placeholder="Search by product or purpose...">
        </div>
      </div>

      <div class="premium-card glass">
        <div class="table-viewport">
          <table class="premium-table">
            <thead>
              <tr>
                <th (click)="sort('id')" class="sortable">Request ID <span class="sort-icon">{{getSortIcon('id')}}</span></th>
                <th (click)="sort('productName')" class="sortable">Product Name <span class="sort-icon">{{getSortIcon('productName')}}</span></th>
                <th>Quantity</th>
                <th (click)="sort('requiredDate')" class="sortable">Required Date <span class="sort-icon">{{getSortIcon('requiredDate')}}</span></th>
                <th>Status</th>
                <th>Vendor</th>
                <th>Total Value</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let req of filteredRequests" class="data-row">
                <td class="id-cell">#{{ req.id?.substring(0,8) }}</td>
                <td class="product-name">{{ req.productName }}</td>
                <td>{{ req.quantity }}</td>
                <td>{{ req.requiredDate | date:'mediumDate' }}</td>
                <td>
                  <span class="status-badge" [ngClass]="req.status?.toLowerCase()">
                    {{ req.status }}
                  </span>
                </td>
                <td class="vendor-cell">{{ req.vendorName || '-' }}</td>
                <td class="value-cell">{{ (req.totalValue | currency) || '-' }}</td>
              </tr>
            </tbody>
          </table>

          <div class="empty-state" *ngIf="filteredRequests.length === 0">
            <div class="empty-icon">🛒</div>
            <h3>No requests found</h3>
            <p>You haven't made any purchase requests yet.</p>
          </div>
        </div>
      </div>

      <!-- ADD REQUEST MODAL -->
      <div class="modal-overlay" *ngIf="showModal">
        <div class="modal-content glass animate-zoom">
          <div class="modal-header">
            <h3>New Purchase Request</h3>
            <button class="close-btn" (click)="closeModal()">×</button>
          </div>
          <form #requestForm="ngForm" (submit)="submitRequest()">
            <div class="form-grid">
              <div class="form-group full-width">
                <label>Product Name</label>
                <input type="text" [(ngModel)]="newRequest.productName" name="productName" required placeholder="e.g., MacBook Pro M3">
              </div>
              <div class="form-group">
                <label>Quantity</label>
                <input type="number" [(ngModel)]="newRequest.quantity" name="quantity" required min="1">
              </div>
              <div class="form-group">
                <label>Required Date</label>
                <input type="date" [(ngModel)]="newRequest.requiredDate" name="requiredDate" required>
              </div>
              <div class="form-group full-width">
                <label>Purpose / Description</label>
                <textarea [(ngModel)]="newRequest.purpose" name="purpose" rows="3" placeholder="Why is this purchase needed?"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="!requestForm.form.valid">Submit Request</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 40px; font-family: 'Outfit', sans-serif; color: white; }
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
    .title-block { display: flex; align-items: center; gap: 24px; }
    .icon-orb { width: 60px; height: 60px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 28px; }
    h1 { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; }
    p { margin: 4px 0 0; color: #94a3b8; }

    .filter-bar { margin-bottom: 32px; padding: 16px; border-radius: 16px; display: flex; gap: 16px; }
    .search-box { flex: 1; position: relative; display: flex; align-items: center; }
    .search-box .icon { position: absolute; left: 16px; color: #64748b; }
    .search-box input { width: 100%; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 12px 12px 12px 48px; color: white; outline: none; transition: 0.3s; }
    .search-box input:focus { border-color: #3b82f6; background: rgba(59, 130, 246, 0.05); }

    .premium-card { background: rgba(30, 41, 59, 0.4); border-radius: 24px; border: 1px solid rgba(255,255,255,0.05); overflow: hidden; }
    .table-viewport { padding: 24px; overflow-x: auto; }
    .premium-table { width: 100%; border-collapse: collapse; }
    .premium-table th { text-align: left; padding: 16px; color: #64748b; font-size: 11px; font-weight: 800; text-transform: uppercase; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .premium-table th.sortable { cursor: pointer; }
    .premium-table th.sortable:hover { color: #3b82f6; }
    .sort-icon { font-size: 10px; margin-left: 4px; }

    .data-row td { padding: 16px; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.02); }
    .id-cell { font-family: monospace; color: #3b82f6; font-weight: 700; }
    .product-name { font-weight: 700; color: #f8fafc; }
    .value-cell { font-weight: 800; color: #10b981; }

    .status-badge { padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 900; text-transform: uppercase; }
    .status-badge.pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    .status-badge.approved { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .status-badge.denied { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

    .empty-state { text-align: center; padding: 60px; }
    .empty-icon { font-size: 48px; opacity: 0.1; margin-bottom: 16px; }

    /* MODAL */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 2000; }
    .modal-content { background: #0f172a; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); width: 100%; max-width: 500px; padding: 32px; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .close-btn { background: none; border: none; color: #64748b; font-size: 24px; cursor: pointer; }
    
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .full-width { grid-column: span 2; }
    .form-group label { display: block; font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 8px; }
    .form-group input, .form-group textarea { width: 100%; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px; color: white; outline: none; }
    .form-group input:focus, .form-group textarea:focus { border-color: #3b82f6; }

    .modal-footer { margin-top: 32px; display: flex; justify-content: flex-end; gap: 16px; }
    .btn-primary { background: #3b82f6; color: white; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: 0.3s; }
    .btn-primary:hover { background: #2563eb; transform: translateY(-2px); }
    .btn-secondary { background: rgba(255,255,255,0.05); color: #94a3b8; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; }

    .animate-zoom { animation: zoomIn 0.3s ease-out; }
    @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `]
})
export class UserPurchaseRequestListComponent implements OnInit {
  requests: any[] = [];
  searchTerm = '';
  sortField = 'requiredDate';
  sortDir: 'asc' | 'desc' = 'desc';
  showModal = false;
  newRequest = {
    productName: '',
    quantity: 1,
    requiredDate: '',
    purpose: ''
  };

  constructor(private prService: PurchaseRequestService) {}

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.prService.getMyRequests().subscribe(res => {
      this.requests = Array.isArray(res) ? res : (res as any).data || [];
    });
  }

  get filteredRequests() {
    return this.requests
      .filter(r => 
        r.productName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        r.purpose?.toLowerCase().includes(this.searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        const valA = a[this.sortField];
        const valB = b[this.sortField];
        if (valA < valB) return this.sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return this.sortDir === 'asc' ? 1 : -1;
        return 0;
      });
  }

  sort(field: string) {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
  }

  getSortIcon(field: string) {
    if (this.sortField !== field) return '↕';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

  openAddModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  submitRequest() {
    this.prService.submitRequest(this.newRequest).subscribe(() => {
      this.loadRequests();
      this.closeModal();
      this.newRequest = { productName: '', quantity: 1, requiredDate: '', purpose: '' };
    });
  }
}
