import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PurchaseRequestService } from '../../core/services/purchase-request.service';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-container animate-fade-in">
      <div class="header-section">
        <div class="welcome-block">
          <h1>Hello, {{ currentUser?.username }}</h1>
          <p>Here's what's happening with your procurement requests today.</p>
        </div>
        <div class="date-chip glass">
          {{ today | date:'fullDate' }}
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card glass primary">
          <div class="icon">📝</div>
          <div class="info">
            <span class="label">Total Requests</span>
            <span class="value">{{ summary.total_requests || 0 }}</span>
          </div>
          <div class="trend positive">↑ Active</div>
        </div>
        <div class="stat-card glass warning">
          <div class="icon">⏳</div>
          <div class="info">
            <span class="label">Pending</span>
            <span class="value">{{ summary.pending_requests || 0 }}</span>
          </div>
          <div class="trend">Awaiting Review</div>
        </div>
        <div class="stat-card glass success">
          <div class="icon">✅</div>
          <div class="info">
            <span class="label">Approved</span>
            <span class="value">{{ summary.approved_requests || 0 }}</span>
          </div>
          <div class="trend positive">↑ Processed</div>
        </div>
        <div class="stat-card glass info">
          <div class="icon">📦</div>
          <div class="info">
            <span class="label">Delivered</span>
            <span class="value">{{ summary.delivered_orders || 0 }}</span>
          </div>
          <div class="trend positive">↑ Completed</div>
        </div>
      </div>

      <div class="content-grid">
        <div class="premium-card glass">
          <div class="card-header">
            <h2>Recent Requests</h2>
            <button routerLink="/purchase-requests" class="btn-text">View All ↗</button>
          </div>
          <div class="table-viewport">
            <table class="premium-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Vendor</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let po of recentRequests" class="data-row">
                  <td class="id-cell">#{{ po.id?.substring(0,8) }}</td>
                  <td class="product-cell">{{ getProductName(po) }}</td>
                  <td>{{ po.totalQuantity || getTotalQuantity(po) }}</td>
                  <td>
                    <span class="status-badge" [ngClass]="po.status?.toLowerCase()">
                      {{ po.status }}
                    </span>
                  </td>
                  <td>{{ po.vendorName || 'Not Assigned' }}</td>
                  <td>
                    <div class="progress-bar-bg">
                      <div class="progress-bar" [style.width.%]="getProgress(po.status)"></div>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="recentRequests.length === 0">
                  <td colspan="6" class="empty-cell">No recent requests found</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 40px; font-family: 'Outfit', sans-serif; color: white; }
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
    h1 { margin: 0; font-size: 36px; font-weight: 900; letter-spacing: -1.5px; }
    p { margin: 8px 0 0; color: #94a3b8; font-size: 16px; }
    .date-chip { padding: 10px 20px; border-radius: 12px; font-size: 14px; font-weight: 700; color: #3b82f6; border: 1px solid rgba(59,130,246,0.2); }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; margin-bottom: 40px; }
    .stat-card { padding: 32px; border-radius: 24px; display: flex; flex-direction: column; gap: 20px; transition: 0.3s; position: relative; overflow: hidden; }
    .stat-card:hover { transform: translateY(-8px); background: rgba(255,255,255,0.05); }
    .stat-card .icon { font-size: 32px; padding: 12px; background: rgba(255,255,255,0.03); width: fit-content; border-radius: 16px; }
    .stat-card .label { font-size: 12px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
    .stat-card .value { font-size: 32px; font-weight: 900; color: #f8fafc; }
    .stat-card .trend { font-size: 11px; font-weight: 800; color: #64748b; }
    .stat-card.primary .value { color: #3b82f6; }
    .stat-card.warning .value { color: #f59e0b; }
    .stat-card.success .value { color: #10b981; }
    .stat-card.info .value { color: #3b82f6; }

    .premium-card { background: rgba(30, 41, 59, 0.4); border-radius: 32px; border: 1px solid rgba(255,255,255,0.05); padding: 32px; }
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .card-header h2 { font-size: 20px; margin: 0; font-weight: 800; }
    .btn-text { background: none; border: none; color: #3b82f6; font-weight: 700; cursor: pointer; }

    .premium-table { width: 100%; border-collapse: collapse; }
    .premium-table th { text-align: left; padding: 16px; color: #475569; font-size: 11px; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .data-row td { padding: 16px; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.02); }
    .id-cell { font-family: monospace; color: #3b82f6; font-weight: 700; }
    .product-cell { font-weight: 700; color: #f1f5f9; }

    .status-badge { padding: 4px 10px; border-radius: 8px; font-size: 10px; font-weight: 900; text-transform: uppercase; }
    .status-badge.pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    .status-badge.approved { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .status-badge.denied { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

    .progress-bar-bg { width: 80px; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
    .progress-bar { height: 100%; background: #3b82f6; border-radius: 3px; transition: 0.5s; }

    .empty-cell { text-align: center; padding: 40px !important; color: #475569; font-style: italic; }

    .animate-fade-in { animation: fadeIn 0.8s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class UserDashboardComponent implements OnInit {
  currentUser: any;
  summary: any = {};
  recentRequests: any[] = [];
  today: Date = new Date();

  constructor(
    private authService: AuthService,
    private prService: PurchaseRequestService,
    private poService: PurchaseOrderService
  ) {
    this.currentUser = this.authService.currentUserValue;
  }

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.prService.getDashboardSummary().subscribe(res => {
      this.summary = res.data;
    });

    // Fetch purchase orders instead of purchase requests for accurate vendor and status info
    this.poService.getAll().subscribe(res => {
      const data = Array.isArray(res) ? res : (res as any).data || [];
      this.recentRequests = data.slice(0, 5); // Show last 5
    });
  }

  getProgress(status: string): number {
    switch (status?.toUpperCase()) {
      case 'DRAFT': return 10;
      case 'SUBMITTED': return 20;
      case 'REQUESTED': return 20;
      case 'PENDING': return 20;
      case 'APPROVED': return 40;
      case 'VENDOR_ASSIGNED': return 50;
      case 'VENDOR_ACCEPTED': return 65;
      case 'DELIVERED': return 80;
      case 'INVOICED': return 85;
      case 'INVOICE_SUBMITTED': return 85;
      case 'PAYMENT_COMPLETED': return 95;
      case 'PAID': return 95;
      case 'COMPLETED': return 100;
      case 'REJECTED': return 0;
      case 'DENIED': return 0;
      case 'CANCELLED': return 0;
      default: return 10;
    }
  }

  getProductName(po: any): string {
    if (po.items && po.items.length > 0) {
      return po.items[0].productName || 'Unknown Product';
    }
    return 'Unknown Product';
  }

  getTotalQuantity(po: any): number {
    if (po.items && po.items.length > 0) {
      return po.items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
    }
    return 0;
  }
}
