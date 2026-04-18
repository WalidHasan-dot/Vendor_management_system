import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-page scrollable-content">
      <div class="content-viewport">

        <!-- HEADER -->
        <div class="header-section">
          <div class="welcome-intelligence">
            <div class="user-orb">
              <span class="initial">
                {{ currentUser?.username?.[0]?.toUpperCase() || 'U' }}
              </span>
            </div>

            <div>
              <h1>{{ getDashboardTitle() }}</h1>
              <p>Welcome, {{ currentUser?.username || 'User' }}</p>
            </div>
          </div>

          <div class="chronos-chip">
            {{ today | date:'medium' }}
          </div>
        </div>

        <!-- ADMIN -->
        <div *ngIf="userRole === 'ADMIN'" class="role-segment">
          <div class="stats-matrix">
            <div class="stat-module">
              <span>Total Users</span>
              <h2>{{ adminStats?.totalUsers || 0 }}</h2>
            </div>

            <div class="stat-module">
              <span>Pending Users</span>
              <h2>{{ adminStats?.pendingUserApprovals || 0 }}</h2>
            </div>

            <div class="stat-module">
              <span>Total Vendors</span>
              <h2>{{ adminStats?.totalVendors || 0 }}</h2>
            </div>
          </div>
        </div>

        <!-- VENDOR -->
        <div *ngIf="userRole === 'VENDOR'" class="role-segment">
          <div class="stats-matrix">
            <div class="stat-module">
              <span>Assigned Orders</span>
              <h2>{{ vendorStats?.totalAssignedOrders || 0 }}</h2>
            </div>

            <div class="stat-module">
              <span>Pending</span>
              <h2>{{ vendorStats?.pendingOrders || 0 }}</h2>
            </div>
          </div>
        </div>

        <!-- USER -->
        <div *ngIf="userRole === 'USER'" class="role-segment">
          <div class="stats-matrix">
            <div class="stat-module">
              <span>My Requests</span>
              <h2>{{ userStats?.myPurchaseOrders?.length || 0 }}</h2>
            </div>
          </div>
        </div>

        <!-- FINANCE -->
        <div *ngIf="userRole === 'FINANCE'" class="role-segment">
          <div class="stats-matrix">
            <div class="stat-module">
              <span>Total Payments</span>
              <h2>{{ financeStats?.totalPayments || 0 }}</h2>
            </div>

            <div class="stat-module">
              <span>Pending Invoices</span>
              <h2>{{ financeStats?.pendingInvoices || 0 }}</h2>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      padding: 24px;
      font-family: Arial, sans-serif;
    }

    .header-section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    .stats-matrix {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .stat-module {
      padding: 16px;
      border-radius: 12px;
      background: #1e293b;
      color: white;
    }

    .user-orb {
      width: 40px;
      height: 40px;
      background: #3b82f6;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
    }
  `]
})
export class DashboardComponent implements OnInit {

  currentUser: any;
  userRole: string = '';
  today: Date = new Date();

  adminStats: any = {};
  vendorStats: any = {};
  userStats: any = {};
  financeStats: any = {};

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initDashboard();

    // ✅ Re-run on every navigation to this component
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.initDashboard();
    });
  }
  initDashboard() {
    this.currentUser = this.authService.currentUserValue;

    if (this.currentUser?.userRole) {
      this.userRole = this.currentUser.userRole;
    } else if (this.currentUser?.roles?.length) {
      const role = this.currentUser.roles[0];
      this.userRole = (typeof role === 'string' ? role : role.name)
        ?.replace('ROLE_', '')
        ?.toUpperCase();
    }

    this.loadData();
  }
  loadData() {
    if (this.userRole === 'ADMIN') {
      this.dashboardService.getAdminStats()
        .subscribe(res => this.adminStats = res?.data || {});
    }

    if (this.userRole === 'VENDOR') {
      this.dashboardService.getVendorStats()
        .subscribe(res => this.vendorStats = res?.data || {});
    }

    if (this.userRole === 'FINANCE') {
      this.dashboardService.getFinanceStats()
        .subscribe(res => this.financeStats = res?.data || {});
    }

    if (this.userRole === 'USER') {
      this.dashboardService.getUserStats()
        .subscribe(res => this.userStats = res?.data || {});
    }
  }

  getDashboardTitle() {
    switch (this.userRole) {
      case 'ADMIN': return 'Admin Dashboard';
      case 'VENDOR': return 'Vendor Dashboard';
      case 'FINANCE': return 'Finance Dashboard';
      default: return 'User Dashboard';
    }
  }
}