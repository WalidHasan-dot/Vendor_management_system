import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="sidebar glass animate-slide-right">
      <div class="brand">
        <div class="logo-orb">V</div>
        <div class="brand-text">
          <span class="main">VMS</span>
          <span class="sub">Intelligence</span>
        </div>
      </div>



      <nav class="nav-container">
<ul class="nav-list">

<!-- COMMON DASHBOARD -->
<li class="nav-item">
<a *ngIf="authService.hasRole('ADMIN')" routerLink="/dashboard/admin" routerLinkActive="active" class="nav-link">
<span class="icon">🏠</span>
<span class="label">Admin Dashboard</span>
</a>

<a *ngIf="authService.hasRole('VENDOR')" routerLink="/dashboard/vendor" routerLinkActive="active" class="nav-link">
<span class="icon">🏠</span>
<span class="label">Vendor Dashboard</span>
</a>

<a *ngIf="authService.hasRole('FINANCE')" routerLink="/dashboard/finance" routerLinkActive="active" class="nav-link">
<span class="icon">🏠</span>
<span class="label">Finance Dashboard</span>
</a>

<!-- USER PANEL -->
<li *ngIf="authService.hasRole('USER')" class="nav-item">
<a routerLink="/dashboard/user" routerLinkActive="active" class="nav-link">
<span class="icon">🏠</span>
<span class="label">User Dashboard</span>
</a>
</li>

<li *ngIf="authService.hasRole('USER')" class="nav-item">
<a routerLink="/purchase-requests" routerLinkActive="active" class="nav-link">
<span class="icon">🛒</span>
<span class="label">Purchase Request</span>
</a>
</li>

<li *ngIf="authService.hasRole('USER')" class="nav-item">
<a routerLink="/rate-vendor" routerLinkActive="active" class="nav-link">
<span class="icon">⭐</span>
<span class="label">Rate Vendor</span>
</a>
</li>

<!-- ADMIN PANEL -->
<li *ngIf="authService.hasRole('ADMIN')" class="nav-item">
<a routerLink="/users" routerLinkActive="active" class="nav-link">
<span class="icon">👥</span>
<span class="label">User Management</span>
</a>
</li>

<li *ngIf="authService.hasRole('ADMIN')" class="nav-item">
<a routerLink="/vendors" routerLinkActive="active" class="nav-link">
<span class="icon">🏢</span>
<span class="label">Vendors</span>
</a>
</li>

<li *ngIf="authService.hasRole('ADMIN')" class="nav-item">
<a routerLink="/requested-purchases" routerLinkActive="active" class="nav-link">
<span class="icon">📝</span>
<span class="label">Requested Purchase</span>
</a>
</li>

<li *ngIf="authService.hasRole('ADMIN')" class="nav-item">
<a routerLink="/purchase-orders" routerLinkActive="active" class="nav-link">
<span class="icon">🛒</span>
<span class="label">Purchase Orders</span>
</a>
</li>

<!-- VENDOR PANEL -->
<li *ngIf="authService.hasRole('VENDOR')" class="nav-item">
<a routerLink="/products" routerLinkActive="active" class="nav-link">
<span class="icon">📦</span>
<span class="label">My Products</span>
</a>
</li>

<li *ngIf="authService.hasRole('VENDOR')" class="nav-item">
<a routerLink="/purchase-orders" routerLinkActive="active" class="nav-link">
<span class="icon">📋</span>
<span class="label">Assigned Orders</span>
</a>
</li>

<li *ngIf="authService.hasRole('VENDOR')" class="nav-item">
<a routerLink="/invoices" routerLinkActive="active" class="nav-link">
<span class="icon">📑</span>
<span class="label">Invoices</span>
</a>
</li>



<!-- FINANCE PANEL -->
<li *ngIf="authService.hasRole('FINANCE')" class="nav-item">
<a routerLink="/invoices" routerLinkActive="active" class="nav-link">
<span class="icon">📑</span>
<span class="label">Invoice Verification</span>
</a>
</li>

<li *ngIf="authService.hasRole('FINANCE')" class="nav-item">
<a routerLink="/payments" routerLinkActive="active" class="nav-link">
<span class="icon">💸</span>
<span class="label">Payments</span>
</a>
</li>

<!-- FINANCE ONLY REPORTS -->
<li *ngIf="authService.hasRole('FINANCE')" class="nav-item">
<a routerLink="/reports" routerLinkActive="active" class="nav-link">
<span class="icon">📊</span>
<span class="label">Reports</span>
</a>
</li>

<!-- COMMON -->
<li class="nav-item">
<a routerLink="/notifications" routerLinkActive="active" class="nav-link">
<span class="icon">🔔</span>
<span class="label">Notifications</span>
</a>
</li>

</ul>
</nav>
      
      <!-- <nav class="nav-container">
        <ul class="nav-list">
          <li class="nav-item">
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
              <span class="icon">🏠</span>
              <span class="label">Control Center</span>
            </a>
          </li>
          
          <li *ngIf="authService.hasRole('ADMIN')" class="nav-item">
            <a routerLink="/vendor-approvals" routerLinkActive="active" class="nav-link">
              <span class="icon">🛡️</span>
              <span class="label">Entity Approval</span>
            </a>
          </li>

          <li *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE') || authService.hasRole('USER')" class="nav-item">
            <a routerLink="/vendors" routerLinkActive="active" class="nav-link">
              <span class="icon">🏢</span>
              <span class="label">Vendor Registry</span>
            </a>
          </li>
          
          <li class="nav-item">
            <a routerLink="/products" routerLinkActive="active" class="nav-link">
              <span class="icon">📦</span>
              <span class="label">Asset Inventory</span>
            </a>
          </li>
          
          <li *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE') || authService.hasRole('USER') || authService.hasRole('VENDOR')" class="nav-item">
            <a routerLink="/purchase-orders" routerLinkActive="active" class="nav-link">
              <span class="icon">🛒</span>
              <span class="label">Directives</span>
            </a>
          </li>
          
          <li *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE') || authService.hasRole('VENDOR')" class="nav-item">
            <a routerLink="/invoices" routerLinkActive="active" class="nav-link">
              <span class="icon">📑</span>
              <span class="label">Fiscal Records</span>
            </a>
          </li>

          <li *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE') || authService.hasRole('VENDOR')" class="nav-item">
            <a routerLink="/payments" routerLinkActive="active" class="nav-link">
              <span class="icon">💸</span>
              <span class="label">Settlement Ledger</span>
            </a>
          </li>
          
          <li *ngIf="authService.hasRole('ADMIN') || authService.hasRole('FINANCE')" class="nav-item">
            <a routerLink="/reports" routerLinkActive="active" class="nav-link">
              <span class="icon">📊</span>
              <span class="label">Analytics Hub</span>
            </a>
          </li>

          <li class="nav-item">
            <a routerLink="/notifications" routerLinkActive="active" class="nav-link">
              <span class="icon">🔔</span>
              <span class="label">Notifications</span>
            </a>
          </li>

          <li *ngIf="authService.hasRole('ADMIN')" class="nav-group">
            <div class="group-label">Security Protocol</div>
            <a routerLink="/users" routerLinkActive="active" class="nav-link">
              <span class="icon">👥</span>
              <span class="label">Operative List</span>
            </a>
            <a routerLink="/audit-logs" routerLinkActive="active" class="nav-link">
              <span class="icon">🕵️</span>
              <span class="label">Audit Stream</span>
            </a>
          </li>
        </ul>
      </nav> -->

      <div class="sidebar-footer">
        <div class="system-status">
          <div class="status-dot"></div>
          <span>Systems Core Stable</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar { width: 300px; height: 100vh; background: rgba(2, 6, 23, 0.6); backdrop-filter: blur(40px); border-right: 1px solid rgba(255, 255, 255, 0.05); position: fixed; left: 0; top: 0; display: flex; flex-direction: column; z-index: 1100; font-family: 'Outfit', sans-serif; }
    
    .brand { padding: 48px 32px; display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
    .logo-orb { width: 44px; height: 44px; background: linear-gradient(135deg, #3b82f6, #1d4ed8); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 900; color: white; box-shadow: 0 10px 20px -5px rgba(59, 130, 246, 0.5); border: 1px solid rgba(255,255,255,0.1); }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-text .main { font-size: 24px; font-weight: 900; color: white; letter-spacing: -1.5px; }
    .brand-text .sub { font-size: 11px; font-weight: 800; color: #3b82f6; text-transform: uppercase; letter-spacing: 2px; margin-top: 2px; }
    
    .nav-container { flex: 1; padding: 0 20px; overflow-y: auto; }
    .nav-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
    
    .nav-link { 
      display: flex; 
      align-items: center; 
      gap: 16px; 
      padding: 14px 20px; 
      color: #94a3b8; 
      text-decoration: none; 
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      font-size: 15px;
      font-weight: 600;
      border-radius: 18px;
      border: 1px solid transparent;
    }
    
    .nav-link .icon { font-size: 20px; opacity: 0.7; transition: transform 0.3s; }
    .nav-link:hover { color: white; background: rgba(255, 255, 255, 0.03); border-color: rgba(255,255,255,0.05); }
    .nav-link:hover .icon { transform: scale(1.2); opacity: 1; }
    
    .nav-link.active { 
      color: white; 
      background: rgba(59, 130, 246, 0.1); 
      border-color: rgba(59, 130, 246, 0.2); 
      box-shadow: 0 10px 30px -10px rgba(59, 130, 246, 0.3); 
    }
    .nav-link.active .icon { opacity: 1; }

    .nav-group { margin-top: 32px; display: flex; flex-direction: column; gap: 8px; }
    .group-label { padding: 0 20px 12px; font-size: 10px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 1.5px; }

    .sidebar-footer { padding: 32px; border-top: 1px solid rgba(255,255,255,0.05); }
    .system-status { display: flex; align-items: center; gap: 12px; font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 10px #10b981; animation: breathe 3s infinite; }
    @keyframes breathe { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

    .animate-slide-right { animation: slideRight 1s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes slideRight { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  `]
})
export class SidebarComponent {
  constructor(public authService: AuthService) { }
}
