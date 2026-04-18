import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { VendorService } from '../../core/services/vendor.service';

@Component({
  selector: 'app-admin-purchase-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="page-container animate-fade-in">

      <div class="header-section">
        <div class="title-block">
          <div class="icon-orb">🛒</div>

          <div>
            <h1>Purchase Orders</h1>
            <p>Manage and track all procurement orders across the system</p>
          </div>

          <button class="create-btn" routerLink="/purchase-orders/add">
            + Create Purchase Order
          </button>
        </div>
      </div>

      <div class="filter-bar glass">
        <div class="filter-group search">
          <label>Search</label>
          <div class="input-wrapper">
            <span class="icon">🔍</span>
            <input type="text" [(ngModel)]="filters.search" placeholder="ID, Product, Vendor...">
          </div>
        </div>

        <div class="filter-group">
          <label>Status</label>
          <select [(ngModel)]="filters.status">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="VENDOR_ACCEPTED">Accepted by Vendor</option>
            <option value="DELIVERED">Delivered</option>
            <option value="INVOICED">Invoiced</option>
            <option value="PAID">Paid</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Vendor</label>
          <select [(ngModel)]="filters.vendorId">
            <option [value]="null">All Vendors</option>
            <option *ngFor="let v of vendors" [value]="v.id">{{ v.companyName }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label>From Date</label>
          <input type="date" [(ngModel)]="filters.fromDate">
        </div>
      </div>

      <div class="premium-card glass">
        <div class="table-viewport">

          <table class="premium-table">
            <thead>
              <tr>
                <th (click)="sort('id')" class="sortable">
                  Order ID <span class="sort-icon">{{getSortIcon('id')}}</span>
                </th>

                <th (click)="sort('vendorName')" class="sortable">
                  Vendor Name <span class="sort-icon">{{getSortIcon('vendorName')}}</span>
                </th>

                <th>Product Name</th>
                <th>Qty</th>
                <th>Price</th>

                <th (click)="sort('createdAt')" class="sortable">
                  Date <span class="sort-icon">{{getSortIcon('createdAt')}}</span>
                </th>

                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let po of filteredOrders" class="data-row">
                <td class="id-cell">#{{ po.id?.substring(0, 8) }}</td>
                <td class="vendor-cell">{{ po.vendorName }}</td>
                <td>{{ po.items?.[0]?.productName || 'Multiple Items' }}</td>
                <td>{{ po.items?.[0]?.quantity || '-' }}</td>
                <td class="price-cell">{{ po.totalAmount | currency }}</td>
                <td>{{ po.createdAt | date:'shortDate' }}</td>

                <td>
                  <span class="status-badge" [ngClass]="po.status?.toLowerCase()">
                    {{ po.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="empty-state" *ngIf="filteredOrders.length === 0">
            <div class="empty-icon">🛒</div>
            <h3>No Orders Found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>

        </div>
      </div>

    </div>
  `,
  styles: [`
    .page-container { padding: 40px; font-family: 'Outfit', sans-serif; color: white; }

    .header-section { margin-bottom: 40px; }

    .title-block {
      display: flex;
      align-items: center;
      gap: 24px;
      width: 100%;
    }

    .icon-orb {
      width: 60px;
      height: 60px;
      background: rgba(59,130,246,0.1);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      border: 1px solid rgba(255,255,255,0.05);
    }

    h1 { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -1px; }
    p { margin: 4px 0 0; color: #94a3b8; }

    .create-btn{
      margin-left:auto;
      background:#3b82f6;
      border:none;
      padding:10px 18px;
      border-radius:12px;
      color:white;
      font-weight:700;
      cursor:pointer;
      transition:0.3s;
    }

    .create-btn:hover{
      background:#2563eb;
      transform:translateY(-2px);
    }

    .filter-bar {
      display: flex;
      gap: 24px;
      padding: 24px;
      background: rgba(30,41,59,0.4);
      border-radius: 24px;
      border: 1px solid rgba(255,255,255,0.05);
      margin-bottom: 32px;
      flex-wrap: wrap;
    }

    .filter-group { display: flex; flex-direction: column; gap: 8px; }
    .filter-group.search { flex:1; min-width:250px; }

    .filter-group label {
      font-size:11px;
      font-weight:800;
      color:#64748b;
      text-transform:uppercase;
      letter-spacing:1px;
    }

    .input-wrapper { position:relative; display:flex; align-items:center; }

    .input-wrapper .icon {
      position:absolute;
      left:12px;
      font-size:14px;
      opacity:0.5;
    }

    .input-wrapper input { padding-left:36px; }

    select,input{
      background:rgba(255,255,255,0.03);
      border:1px solid rgba(255,255,255,0.1);
      border-radius:12px;
      padding:10px 16px;
      color:white;
      outline:none;
      transition:0.3s;
      font-size:14px;
    }

    select:focus,input:focus{
      border-color:#3b82f6;
      background:rgba(59,130,246,0.05);
    }

    .premium-card{
      background:rgba(30,41,59,0.4);
      backdrop-filter:blur(20px);
      border-radius:24px;
      border:1px solid rgba(255,255,255,0.05);
      overflow:hidden;
    }

    .table-viewport{ padding:24px; overflow-x:auto; }

    .premium-table{ width:100%; border-collapse:collapse; }

    .premium-table th{
      text-align:left;
      padding:16px;
      color:#64748b;
      font-size:12px;
      font-weight:800;
      text-transform:uppercase;
      letter-spacing:1px;
      border-bottom:1px solid rgba(255,255,255,0.05);
    }

    .premium-table th.sortable{ cursor:pointer; }

    .premium-table th.sortable:hover{ color:#3b82f6; }

    .sort-icon{ font-size:10px; margin-left:4px; }

    .data-row{
      border-bottom:1px solid rgba(255,255,255,0.02);
      transition:all 0.3s;
    }

    .data-row:hover{ background:rgba(255,255,255,0.02); }

    .data-row td{ padding:16px; font-size:14px; }

    .id-cell{ font-family:monospace; color:#3b82f6; font-weight:700; }
    .vendor-cell{ font-weight:700; color:#f8fafc; }
    .price-cell{ font-weight:900; color:#34d399; }

    .status-badge{
      padding:4px 10px;
      border-radius:8px;
      font-size:11px;
      font-weight:900;
      text-transform:uppercase;
    }

    .status-badge.pending{ background:rgba(245,158,11,0.1); color:#f59e0b; }
    .status-badge.vendor_accepted{ background:rgba(59,130,246,0.1); color:#3b82f6; }
    .status-badge.delivered{ background:rgba(16,185,129,0.1); color:#10b981; }
    .status-badge.invoiced{ background:rgba(139,92,246,0.1); color:#8b5cf6; }
    .status-badge.paid{ background:#10b981; color:white; }

    .empty-state{ text-align:center; padding:60px; }
    .empty-icon{ font-size:48px; opacity:0.1; margin-bottom:16px; }

    .animate-fade-in{ animation:fadeIn 0.8s ease-out; }

    @keyframes fadeIn{
      from{ opacity:0; transform:translateY(10px);}
      to{ opacity:1; transform:translateY(0);}
    }
  `]
})
export class AdminPurchaseOrderListComponent implements OnInit {

  orders: any[] = [];
  vendors: any[] = [];

  filters = {
    search: '',
    status: '',
    vendorId: null,
    fromDate: ''
  };

  sortField = 'createdAt';
  sortDir: 'asc' | 'desc' = 'desc';

  constructor(
    private poService: PurchaseOrderService,
    private vendorService: VendorService
  ) {}

  ngOnInit() {
    this.loadOrders();
    this.loadVendors();
  }

  loadOrders() {
    this.poService.adminGetAll().subscribe(res => {
      this.orders = Array.isArray(res) ? res : (res as any).data || [];
    });
  }

  loadVendors() {
    this.vendorService.getAll().subscribe(res => {
      this.vendors = Array.isArray(res) ? res : (res as any).data || [];
    });
  }

  get filteredOrders() {
    return this.orders
      .filter(po => {

        const matchesSearch =
          !this.filters.search ||
          po.id.toLowerCase().includes(this.filters.search.toLowerCase()) ||
          po.vendorName?.toLowerCase().includes(this.filters.search.toLowerCase()) ||
          po.items?.[0]?.productName?.toLowerCase().includes(this.filters.search.toLowerCase());

        const matchesStatus = !this.filters.status || po.status === this.filters.status;
        const matchesVendor = !this.filters.vendorId || po.vendorId === this.filters.vendorId;
        const matchesDate = !this.filters.fromDate || new Date(po.createdAt) >= new Date(this.filters.fromDate);

        return matchesSearch && matchesStatus && matchesVendor && matchesDate;

      })
      .sort((a,b) => {

        const valA = a[this.sortField];
        const valB = b[this.sortField];

        if (valA < valB) return this.sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return this.sortDir === 'asc' ? 1 : -1;

        return 0;
      });
  }

  sort(field:string){

    if(this.sortField === field){
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    }
    else{
      this.sortField = field;
      this.sortDir = 'asc';
    }

  }

  getSortIcon(field:string){
    if(this.sortField !== field) return '↕';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

}