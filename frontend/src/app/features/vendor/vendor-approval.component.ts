import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VendorService } from '../../core/services/vendor.service';

@Component({
  selector: 'app-vendor-approval',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="approval-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">🛡️</span>
          </div>
          <div class="intel-text">
            <h1>Entity Validation</h1>
            <p>Review and authorize pending partner registration sequences</p>
          </div>
        </div>
      </div>

      <div class="content-viewport animate-fade-in">
        <div class="premium-card glass">
          <div class="viewport-table">
            <table class="intelligence-table">
              <thead>
                <tr>
                  <th>Corporation</th>
                  <th>Lead Operative</th>
                  <th>Communication</th>
                  <th>Sector</th>
                  <th>Current Status</th>
                  <th class="ops-head">Directives</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let vendor of pendingVendors" class="sequence-row">
                  <td class="identity-cell">
                    <div class="entity-orb">{{ vendor.companyName[0].toUpperCase() }}</div>
                    <span class="handle">{{ vendor.companyName }}</span>
                  </td>
                  <td class="operative-cell">
                    <span class="op-name">{{ vendor.contactPerson }}</span>
                  </td>
                  <td class="comms-cell">
                    <span class="comms-hash">{{ vendor.email }}</span>
                  </td>
                  <td><span class="sector-tag">{{ vendor.category || 'GENERAL' }}</span></td>
                  <td><span class="status-token pending">{{ vendor.status }}</span></td>
                  <td class="operations-cell">
                    <div class="directive-actions">
                      <button class="btn-directive approve" (click)="approve(vendor.id)">
                        <span class="btn-icon">✓</span>
                        Authorize
                      </button>
                      <button class="btn-directive reject" (click)="reject(vendor.id)">
                        <span class="btn-icon">✕</span>
                        Terminate
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="pendingVendors.length === 0">
                  <td colspan="6">
                    <div class="void-placeholder">
                      <span class="void-icon">🛰️</span>
                      <p>No registration sequences awaiting validation</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .approval-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(15, 23, 42, 0.3); }

    .identity-cell { display: flex; align-items: center; gap: 18px; }
    .entity-orb { width: 44px; height: 44px; background: linear-gradient(135deg, #1e293b, #0f172a); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 900; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }
    .handle { font-weight: 900; color: #f8fafc; font-size: 16px; }

    .op-name { font-weight: 800; color: #cbd5e1; }
    .comms-hash { font-family: 'JetBrains Mono', monospace; color: #64748b; font-size: 13px; font-weight: 700; }

    .sector-tag { padding: 4px 12px; background: rgba(255,255,255,0.03); color: #94a3b8; border-radius: 8px; font-size: 11px; font-weight: 900; border: 1px solid rgba(255,255,255,0.05); text-transform: uppercase; }

    .status-token { padding: 8px 18px; border-radius: 14px; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 1px; border: 1px solid transparent; }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }

    .directive-actions { display: flex; gap: 12px; }
    .btn-directive { padding: 10px 20px; border-radius: 14px; border: none; font-weight: 900; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 10px; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); text-transform: uppercase; letter-spacing: 0.5px; }
    .btn-directive .btn-icon { font-size: 16px; font-weight: 400; }
    
    .btn-directive.approve { background: #10b981; color: white; box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4); }
    .btn-directive.approve:hover { background: #059669; transform: translateY(-3px); box-shadow: 0 15px 30px -5px rgba(5, 150, 105, 0.6); }
    
    .btn-directive.reject { background: #ef4444; color: white; box-shadow: 0 10px 20px -5px rgba(239, 68, 68, 0.4); }
    .btn-directive.reject:hover { background: #dc2626; transform: translateY(-3px); box-shadow: 0 15px 30px -5px rgba(220, 38, 38, 0.6); }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder p { color: #475569; font-weight: 900; font-size: 15px; text-transform: uppercase; letter-spacing: 1.5px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
  `]
})
export class VendorApprovalComponent implements OnInit {
  pendingVendors: any[] = [];

  constructor(private vendorService: VendorService) { }

  ngOnInit() {
    this.vendorService.vendors$.subscribe(vendors => {
      this.pendingVendors = vendors.filter((v: any) => v.status === 'PENDING');
    });
    this.vendorService.fetchVendors();
  }

  approve(id: string) {
    if (confirm('Authorize this partnership sequence?')) {
      this.vendorService.approveVendor(id).subscribe({
        next: () => console.log('Vendor approved'),
        error: (err) => alert(err.error?.message || 'Error authorizing vendor')
      });
    }
  }

  reject(id: string) {
    if (confirm('Terminate this registration sequence?')) {
      this.vendorService.rejectVendor(id).subscribe({
        next: () => console.log('Vendor rejected'),
        error: (err) => alert(err.error?.message || 'Error terminating vendor')
      });
    }
  }
}
