import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseRequestService } from '../../core/services/purchase-request.service';

@Component({
  selector: 'app-rate-vendor-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page-container animate-fade-in">
      <div class="header-section">
        <div class="title-block">
          <div class="icon-orb">⭐</div>
          <div>
            <h1>Rate Vendors</h1>
            <p>Provide feedback on completed procurement services</p>
          </div>
        </div>
      </div>

      <div class="premium-card glass">
        <div class="table-viewport">
          <table class="premium-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product</th>
                <th>Vendor Name</th>
                <th>Delivery Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of eligibleOrders" class="data-row">
                <td class="id-cell">#{{ order.id?.substring(0,8) }}</td>
                <td class="product-cell">{{ order.productName || 'Purchase Order Items' }}</td>
                <td class="vendor-cell">{{ order.vendorName }}</td>
                <td>{{ order.deliveryDate || order.createdAt | date:'mediumDate' }}</td>
                <td>
                  <span class="status-badge" [ngClass]="order.status?.toLowerCase()">
                    {{ order.status }}
                  </span>
                </td>
                <td>
                  <button class="btn-rate" (click)="openRatingModal(order)">
                    Rate Vendor
                  </button>
                </td>
              </tr>
              <tr *ngIf="eligibleOrders.length === 0">
                <td colspan="6" class="empty-cell">No orders currently eligible for rating.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- RATING MODAL -->
      <div class="modal-overlay" *ngIf="showModal">
        <div class="modal-content glass animate-zoom">
          <div class="modal-header">
            <h3>Rate {{ selectedOrder?.vendorName }}</h3>
            <button class="close-btn" (click)="closeModal()">×</button>
          </div>
          <div class="rating-body">
            <div class="star-selector">
              <span *ngFor="let s of [1,2,3,4,5]" 
                    class="star" 
                    [class.active]="ratingData.rating >= s"
                    (click)="setRating(s)">
                ★
              </span>
            </div>
            <div class="form-group">
              <label>Review Comment</label>
              <textarea [(ngModel)]="ratingData.comment" name="comment" rows="4" placeholder="How was the service and product quality?"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeModal()">Cancel</button>
            <button class="btn-primary" (click)="submitRating()" [disabled]="ratingData.rating === 0">Submit Rating</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 40px; font-family: 'Outfit', sans-serif; color: white; }
    .header-section { margin-bottom: 40px; }
    .title-block { display: flex; align-items: center; gap: 24px; }
    .icon-orb { width: 60px; height: 60px; background: rgba(245, 158, 11, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #f59e0b; }
    h1 { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; }

    .premium-card { background: rgba(30, 41, 59, 0.4); border-radius: 24px; border: 1px solid rgba(255,255,255,0.05); overflow: hidden; }
    .table-viewport { padding: 24px; }
    .premium-table { width: 100%; border-collapse: collapse; }
    .premium-table th { text-align: left; padding: 16px; color: #64748b; font-size: 11px; font-weight: 800; text-transform: uppercase; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .data-row td { padding: 16px; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.02); }
    
    .id-cell { font-family: monospace; color: #3b82f6; font-weight: 700; }
    .product-cell { font-weight: 700; color: #f8fafc; }
    .vendor-cell { color: #94a3b8; }

    .status-badge { padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 950; text-transform: uppercase; }
    .status-badge.delivered { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .status-badge.completed { background: #10b981; color: white; }

    .btn-rate { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: 1px solid rgba(59,130,246,0.2); padding: 8px 16px; border-radius: 10px; font-weight: 800; font-size: 12px; cursor: pointer; transition: 0.3s; }
    .btn-rate:hover { background: #3b82f6; color: white; }

    .empty-cell { text-align: center; padding: 60px !important; color: #475569; font-style: italic; }

    /* MODAL */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 2000; }
    .modal-content { background: #0f172a; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); width: 100%; max-width: 450px; padding: 32px; text-align: center; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .close-btn { background: none; border: none; color: #64748b; font-size: 24px; cursor: pointer; }

    .star-selector { display: flex; justify-content: center; gap: 8px; font-size: 40px; margin-bottom: 24px; }
    .star { cursor: pointer; color: rgba(255,255,255,0.1); transition: 0.2s; }
    .star.active { color: #f59e0b; text-shadow: 0 0 20px rgba(245, 158, 11, 0.5); }
    .star:hover { transform: scale(1.2); }

    .form-group { text-align: left; }
    .form-group label { display: block; font-size: 11px; font-weight: 800; color: #64748b; margin-bottom: 8px; text-transform: uppercase; }
    textarea { width: 100%; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; color: white; outline: none; }

    .modal-footer { margin-top: 32px; display: flex; gap: 16px; }
    .btn-primary { flex: 1; background: #3b82f6; color: white; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; }
    .btn-secondary { flex: 1; background: rgba(255,255,255,0.05); color: #94a3b8; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; }
  `]
})
export class RateVendorListComponent implements OnInit {
  eligibleOrders: any[] = [];
  showModal = false;
  selectedOrder: any = null;
  ratingData = {
    rating: 0,
    comment: '',
    vendorId: '',
    purchaseOrderId: ''
  };

  constructor(private prService: PurchaseRequestService) {}

  ngOnInit() {
    this.loadEligibleOrders();
  }

  loadEligibleOrders() {
    this.prService.getCompletedOrders().subscribe(res => {
      this.eligibleOrders = Array.isArray(res) ? res : (res as any).data || [];
    });
  }

  openRatingModal(order: any) {
    this.selectedOrder = order;
    this.ratingData = {
      rating: 0,
      comment: '',
      vendorId: order.vendorId,
      purchaseOrderId: order.id
    };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  setRating(r: number) {
    this.ratingData.rating = r;
  }

  submitRating() {
    this.prService.rateVendor(this.ratingData).subscribe(() => {
      this.loadEligibleOrders();
      this.closeModal();
      alert('Thank you for your feedback!');
    });
  }
}
