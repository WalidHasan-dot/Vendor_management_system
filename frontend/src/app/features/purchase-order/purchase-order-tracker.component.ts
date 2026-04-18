import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { VendorService } from '../../core/services/vendor.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-purchase-order-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="po-tracker-page scrollable-content" *ngIf="purchaseOrder">
      <div class="content-viewport">
        <div class="header-section">
          <div class="title-block">
            <h1>Request Timeline — #{{ (purchaseOrder?.id?.toString() || '').substring(0, 8).toUpperCase() }}</h1>
            <p>End‑to‑end trace of approval, vendor assignment, delivery and settlement.</p>
          </div>
        </div>

        <div class="layout-grid">
          <div class="summary-card glass">
            <div class="summary-row">
              <span class="label">Vendor</span>
              <span class="value">{{ purchaseOrder.vendorName }}</span>
            </div>
            <div class="summary-row">
              <span class="label">Requested By</span>
              <span class="value">{{ purchaseOrder.createdByUsername }}</span>
            </div>
            <div class="summary-row">
              <span class="label">Status</span>
              <span class="value">
                <span class="status-token" [ngClass]="purchaseOrder.status?.toLowerCase()">
                  {{ purchaseOrder.status }}
                </span>
              </span>
            </div>
            <div class="summary-row">
              <span class="label">Total Amount</span>
              <span class="value total">{{ purchaseOrder.totalAmount | currency }}</span>
            </div>

            <div class="user-actions"
                 *ngIf="authService.hasRole('USER') && purchaseOrder.createdById === authService.currentUserValue?.id">
              <button class="btn-confirm"
                      *ngIf="['DELIVERED', 'INVOICE_SUBMITTED', 'PAYMENT_COMPLETED'].includes(purchaseOrder.status)"
                      (click)="confirmDelivery()">
                Confirm Delivery
              </button>

              <div class="rating-section" *ngIf="purchaseOrder.status === 'COMPLETED'">
                <h3>Rate Vendor</h3>
                <div class="stars">
                  <span *ngFor="let s of [1,2,3,4,5]"
                        (click)="rating = s"
                        [class.active]="s <= rating">★</span>
                </div>
                <textarea [(ngModel)]="ratingComment" placeholder="Optional feedback about this vendor..."></textarea>
                <button class="btn-rate" (click)="submitRating()" [disabled]="savingRating || !rating">
                  {{ savingRating ? 'Saving...' : 'Submit Rating' }}
                </button>
              </div>
            </div>
          </div>

          <div class="timeline-card glass">
            <h2>Timeline</h2>
            <ul class="timeline-list" *ngIf="timeline.length; else noTimeline">
              <li *ngFor="let entry of timeline">
                <div class="timeline-row">
                  <div class="timeline-meta">
                    <span class="timeline-action">{{ entry.action }}</span>
                    <span class="timeline-user">{{ entry.performedBy }}</span>
                  </div>
                  <div class="timeline-details">
                    <span class="timeline-time">{{ entry.timestamp | date:'short' }}</span>
                    <span class="timeline-text">{{ entry.details }}</span>
                  </div>
                </div>
              </li>
            </ul>
            <ng-template #noTimeline>
              <p class="empty-text">No audit trail available for this request yet.</p>
            </ng-template>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .po-tracker-page { padding: 48px; min-height: 100vh; font-family: 'Outfit', sans-serif; }
    .header-section { margin-bottom: 32px; }
    .title-block h1 { margin: 0 0 6px; font-size: 30px; font-weight: 900; color: #e5e7eb; }
    .title-block p { margin: 0; color: #9ca3af; }
    .layout-grid { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: 28px; }
    @media (max-width: 960px) { .layout-grid { grid-template-columns: minmax(0, 1fr); } }

    .glass { background: rgba(15,23,42,0.7); border-radius: 24px; border: 1px solid rgba(148,163,184,0.3); padding: 24px 28px; }

    .summary-card .summary-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: #e5e7eb; }
    .summary-card .label { text-transform: uppercase; font-size: 11px; color: #9ca3af; letter-spacing: 1px; }
    .summary-card .total { font-weight: 900; color: #22c55e; }

    .status-token { padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 800; border: 1px solid transparent; text-transform: uppercase; }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.4); }
    .status-token.approved, .status-token.completed, .status-token.vendor_accepted { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.4); }
    .status-token.cancelled, .status-token.rejected, .status-token.denied, .status-token.vendor_rejected { background: rgba(239, 68, 68, 0.1); color: #f87171; border-color: rgba(239, 68, 68, 0.4); }
    .status-token.submitted, .status-token.vendor_assigned, .status-token.delivered, .status-token.request_submitted { background: rgba(59,130,246,0.12); color: #60a5fa; border-color: rgba(59,130,246,0.4); }
    .status-token.invoice_submitted { background: rgba(99, 102, 241, 0.1); color: #818cf8; border-color: rgba(99, 102, 241, 0.4); }
    .status-token.payment_completed { background: rgba(16, 185, 129, 0.2); color: #10b981; border-color: rgba(16, 185, 129, 0.6); }

    .timeline-card h2 { margin: 0 0 16px; font-size: 18px; font-weight: 900; color: #e5e7eb; }
    .timeline-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
    .timeline-row { display: flex; flex-direction: column; gap: 4px; border-left: 2px solid rgba(75,85,99,0.8); padding-left: 12px; }
    .timeline-meta { display: flex; justify-content: space-between; font-size: 13px; }
    .timeline-action { font-weight: 800; color: #e5e7eb; }
    .timeline-user { font-weight: 600; color: #9ca3af; }
    .timeline-details { display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
    .timeline-text { margin-left: 10px; flex: 1; text-align: right; }
    .empty-text { color: #6b7280; font-size: 13px; }

    .user-actions { margin-top: 18px; display: flex; flex-direction: column; gap: 14px; }
    .btn-confirm { align-self: flex-start; padding: 8px 16px; background: #10b981; color: white; border-radius: 9999px; border: none; font-size: 13px; font-weight: 800; cursor: pointer; }
    .btn-confirm:hover { background: #059669; }

    .rating-section h3 { margin: 4px 0 6px; font-size: 15px; font-weight: 800; color: #e5e7eb; }
    .stars { margin-bottom: 6px; }
    .stars span { cursor: pointer; font-size: 20px; color: #4b5563; margin-right: 4px; }
    .stars span.active { color: #fbbf24; }
    .rating-section textarea { width: 100%; min-height: 70px; border-radius: 12px; border: 1px solid rgba(156,163,175,0.5); background: rgba(15,23,42,0.9); color: #e5e7eb; padding: 8px; font-size: 13px; }
    .btn-rate { margin-top: 6px; padding: 8px 16px; border-radius: 9999px; border: none; background: #3b82f6; color: white; font-weight: 800; font-size: 12px; cursor: pointer; }
    .btn-rate:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class PurchaseOrderTrackerComponent implements OnInit {
  purchaseOrder: any;
  timeline: any[] = [];
  rating = 0;
  ratingComment = '';
  savingRating = false;

  constructor(
    private route: ActivatedRoute,
    private poService: PurchaseOrderService,
    private vendorService: VendorService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { return; }

    this.poService.getById(id).subscribe(res => this.purchaseOrder = res.data ? res.data : res);
    this.poService.getTimeline(id).subscribe(res => {
      this.timeline = Array.isArray((res as any)?.data) ? (res as any).data : (res as any || []);
    });
  }

  confirmDelivery() {
    if (!this.purchaseOrder?.id) { return; }
    if (!confirm('Confirm that you have received this order?')) { return; }
    this.poService.confirmDelivery(this.purchaseOrder.id).subscribe(po => {
      this.purchaseOrder = po;
      alert('Delivery confirmed.');
    });
  }

  submitRating() {
    if (!this.purchaseOrder?.vendorId || !this.purchaseOrder?.id || !this.rating) {
      return;
    }
    this.savingRating = true;
    const payload = {
      purchaseOrderId: this.purchaseOrder.id,
      rating: this.rating,
      comment: this.ratingComment
    };
    this.vendorService.rateVendor(this.purchaseOrder.vendorId, payload).subscribe({
      next: () => {
        this.savingRating = false;
        alert('Thank you for your feedback.');
      },
      error: () => {
        this.savingRating = false;
      }
    });
  }
}

