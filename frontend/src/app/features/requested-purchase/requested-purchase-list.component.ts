import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseRequestService } from '../../core/services/purchase-request.service';
import { VendorService } from '../../core/services/vendor.service';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-requested-purchase-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page-container animate-fade-in">
      <div class="header-section">
        <div class="title-block">
          <div class="icon-orb">📝</div>
          <div>
            <h1>Requested Purchase</h1>
            <p>Review and approve procurement requests from users</p>
          </div>
        </div>
      </div>

      <div class="premium-card glass">
        <div class="table-viewport">
          <table class="premium-table" *ngIf="requests.length > 0; else emptyState">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>User Name</th>
                <th>Product Name</th>
                <th>Quantity</th>
                <th>Required Date</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let req of requests" class="data-row">
                <td class="id-cell">#{{ req.id?.substring(0, 8) }}</td>
                <td>{{ req.userName }}</td>
                <td>{{ req.productName }}</td>
                <td>{{ req.quantity }}</td>
                <td>{{ req.requiredDate | date:'mediumDate' }}</td>
                <td><span class="purpose-text" [title]="req.purpose">{{ req.purpose || '-' }}</span></td>
                <td>
                  <span class="status-badge" [ngClass]="req.status?.toLowerCase()">
                    {{ formatStatus(req.status) }}
                  </span>
                </td>
                <td class="actions-cell">
  <button class="btn-icon view" title="View Details">👁</button>
  <ng-container *ngIf="req.status === 'PENDING'">
    <button class="btn-icon approve" (click)="openApprovalModal(req)" title="Approve">✓</button>
    <button class="btn-icon deny" (click)="denyRequest(req)" title="Deny">✗</button>
  </ng-container>
  <span *ngIf="req.status !== 'PENDING'" 
        class="status-badge" [ngClass]="req.status?.toLowerCase()">
    {{ formatStatus(req.status) }}
  </span>
</td>
              </tr>
            </tbody>
          </table>

          <ng-template #emptyState>
            <div class="empty-state">
              <div class="empty-icon">📝</div>
              <h3>No Pending Requests</h3>
              <p>All purchase requests have been processed.</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- APPROVAL MODAL -->
      <div class="modal-overlay" *ngIf="showModal">
        <div class="modal-content glass animate-zoom">
          <div class="modal-header">
            <h3>Approve Request & Create PO</h3>
            <button class="close-btn" (click)="closeModal()">×</button>
          </div>
          <form (submit)="submitApproval($event)">
            <div class="form-grid">
              <div class="form-group">
                <label>Vendor</label>
                <select [(ngModel)]="approvalData.vendorId" name="vendorId" required (change)="onVendorChange()">
                  <option [value]="null">Select Vendor</option>
                  <option *ngFor="let v of vendors" [value]="v.id">{{ v.companyName }}</option>
                </select>
              </div>
              <div class="form-group full-width" *ngIf="vendorProducts.length > 0">
                <label>Select Product from Vendor</label>
                <select [(ngModel)]="selectedProductId" name="productId" (change)="onProductSelect()">
                  <option [value]="null">Choose a product...</option>
                  <option *ngFor="let p of vendorProducts" [value]="p.id">
                    {{ getNamePriceStock(p) }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label>Product Name</label>
                <input type="text" [(ngModel)]="approvalData.productName" name="productName" required>
              </div>
              <div class="form-group">
                <label>Quantity</label>
                <input type="number" [(ngModel)]="approvalData.quantity" name="quantity" required>
              </div>
              <div class="form-group">
                <label>Price per Unit</label>
                <input type="number" [(ngModel)]="approvalData.price" name="price" required>
              </div>
              <div class="form-group">
                <label>Delivery Date</label>
                <input type="datetime-local" [(ngModel)]="approvalData.deliveryDate" name="deliveryDate" required>
              </div>
              <div class="form-group full-width">
                <label>Notes</label>
                <textarea [(ngModel)]="approvalData.notes" name="notes" rows="3"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="isSubmitting">
  {{ isSubmitting ? 'Processing...' : 'Create Purchase Order' }}
</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 40px; font-family: 'Outfit', sans-serif; color: white; }
    .header-section { margin-bottom: 40px; }
    .title-block { display: flex; align-items: center; gap: 24px; }
    .icon-orb { width: 60px; height: 60px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 28px; border: 1px solid rgba(255,255,255,0.05); }
    h1 { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; }
    p { margin: 4px 0 0; color: #94a3b8; }

    .premium-card { background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(20px); border-radius: 24px; border: 1px solid rgba(255,255,255,0.05); overflow: hidden; }
    .table-viewport { padding: 24px; overflow-x: auto; }
    .premium-table { width: 100%; border-collapse: collapse; }
    .premium-table th { text-align: left; padding: 16px; color: #64748b; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .data-row { border-bottom: 1px solid rgba(255,255,255,0.02); transition: all 0.3s; }
    .data-row:hover { background: rgba(255,255,255,0.02); }
    .data-row td { padding: 16px; font-size: 14px; }
    .id-cell { font-family: monospace; color: #3b82f6; font-weight: 700; }
    .purpose-text { display: block; max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #64748b; }

    .status-badge { padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 900; text-transform: uppercase; }
    .status-badge.pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    .status-badge.approved { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .status-badge.denied { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

    .actions-cell { display: flex; gap: 8px; }
    .btn-icon { width: 32px; height: 32px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); background: rgba(255,255,255,0.03); color: #64748b; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; justify-content: center; }
    .btn-icon:hover { background: rgba(255,255,255,0.1); color: white; transform: translateY(-2px); }
    .btn-icon.approve:hover { color: #10b981; border-color: #10b981; }
    .btn-icon.deny:hover { color: #ef4444; border-color: #ef4444; }

    .empty-state { text-align: center; padding: 60px; }
    .empty-icon { font-size: 48px; opacity: 0.1; margin-bottom: 16px; }
    .empty-state h3 { color: #475569; margin: 0; }
    .empty-state p { color: #334155; }

    /* MODAL STYLES */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 2000; }
    .modal-content { background: #0f172a; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); width: 100%; max-width: 600px; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .close-btn { background: none; border: none; color: #64748b; font-size: 24px; cursor: pointer; }
    
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .full-width { grid-column: span 2; }
    .form-group label { display: block; font-size: 12px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 8px; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px; color: white; outline: none; transition: 0.3s; }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #3b82f6; background: rgba(59, 130, 246, 0.05); }

    .modal-footer { margin-top: 32px; display: flex; justify-content: flex-end; gap: 16px; }
    .btn-primary { background: #3b82f6; color: white; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: 0.3s; }
    .btn-primary:hover { background: #2563eb; transform: translateY(-2px); }
    .btn-secondary { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; }

    .animate-zoom { animation: zoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes zoomIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `]
})
export class RequestedPurchaseListComponent implements OnInit {
  requests: any[] = [];
  vendors: any[] = [];
  vendorProducts: any[] = [];
  selectedProductId: string | null = null;
  showModal = false;
  selectedRequest: any = null;
  approvalData: any = {
    vendorId: null,
    productName: '',
    quantity: 1,
    price: 0,
    deliveryDate: '',
    notes: ''
  };

  constructor(
    private prService: PurchaseRequestService,
    private vendorService: VendorService,
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadRequests();
    this.loadVendors();
  }

  loadRequests() {
    this.prService.getAllPending().subscribe(res => {
      this.requests = Array.isArray(res) ? res : (res as any).data || [];
      this.cdr.detectChanges(); // Force change detection
    });
  }

  formatStatus(status: string): string {
    if (!status) return 'UNKNOWN';
    const s = status.toUpperCase();
    if (s === 'APPROVED') return 'DONE';
    return s;
  }

  loadVendors() {
    this.vendorService.getAll().subscribe(res => {
      this.vendors = Array.isArray(res) ? res : (res as any).data || [];
      this.cdr.detectChanges(); // Force change detection
    });
  }

  openApprovalModal(req: any) {
    this.selectedRequest = req;
    this.approvalData = {
      vendorId: null,
      productName: req.productName,
      quantity: req.quantity,
      price: 0,
      deliveryDate: '',
      notes: ''
    };
    this.vendorProducts = [];
    this.selectedProductId = null;
    this.showModal = true;
  }

  onVendorChange() {
    this.vendorProducts = [];
    this.selectedProductId = null;
    if (this.approvalData.vendorId) {
      this.productService.getByVendor(this.approvalData.vendorId).subscribe({
        next: (products) => {
          this.vendorProducts = products;
          this.cdr.detectChanges(); // Force change detection
        },
        error: (err) => {
          console.error('Failed to load vendor products:', err);
          this.vendorProducts = [];
          this.cdr.detectChanges();
        }
      });
    }
  }

  onProductSelect() {
    if (this.selectedProductId) {
      const product = this.vendorProducts.find(p => p.id === this.selectedProductId);
      if (product) {
        this.approvalData.productName = product.name;
        this.approvalData.price = product.price;
      }
    } else {
      // Reset to original request values if no product selected
      if (this.selectedRequest) {
        this.approvalData.productName = this.selectedRequest.productName;
      }
    }
  }

  getNamePriceStock(product: any): string {
    const stock = product.stock != null ? product.stock : 'N/A';
    return `${product.name} - $${product.price} (Stock: ${stock})`;
  }

  closeModal() {
    this.showModal = false;
  }

  isSubmitting = false;
  submitApproval(event: Event) {
  event.preventDefault();
  if (!this.approvalData.vendorId) {
    alert('Please select a vendor');
    return;
  }
  this.isSubmitting = true;
  this.cdr.detectChanges(); // Update UI to show loading state
  this.prService.approve(this.selectedRequest.id, this.approvalData).subscribe({
    next: () => {
      this.isSubmitting = false;
      this.closeModal();
      alert('Purchase request approved and Purchase Order created successfully!');
      this.router.navigate(['/purchase-orders']);
    },
    error: (err) => {
      this.isSubmitting = false;
      this.cdr.detectChanges();
      alert(err?.error?.message || 'Approval failed. Request may already be processed.');
    }
  });
}

  denyRequest(req: any) {
    if (confirm('Are you sure you want to deny this request?')) {
      this.prService.deny(req.id).subscribe({
        next: () => {
          alert('Purchase request denied successfully.');
          this.loadRequests(); // Refresh the list to remove the denied request
        },
        error: (err) => {
          const errorMsg = err?.error?.message || err?.error?.error || 'Deny failed. Request may already be processed.';
          console.error('Deny error:', err);
          alert(errorMsg);
          // Still refresh the list in case the request was already processed
          this.loadRequests();
        }
      });
    }
  }
}
