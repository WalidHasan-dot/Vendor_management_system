import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../core/services/report.service';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="report-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">📊</span>
          </div>
          <div class="intel-text">
            <h1>Analytical Hub</h1>
            <p>Extract actionable insights from real-time enterprise data streams and fiscal vectors</p>
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <div *ngIf="error" class="error-banner animate-fade-in">
        <span class="error-icon">⚠️</span>
        <span class="error-text">{{ error }}</span>
        <button class="btn-dismiss" (click)="error = null">×</button>
      </div>

      <div class="reports-grid animate-fade-in">
        <!-- Vendor Report -->
        <div class="report-card glass animate-slide-up">
          <div class="card-glow primary"></div>
          <div class="card-content">
            <div class="icon-orb primary">
              <span class="symbol">🏢</span>
            </div>
            <div class="info">
              <h3>Vendor Ecosystem</h3>
              <p>Comprehensive architectural overview of partners, global classifications, and operational health status.</p>
            </div>
            <div class="meta-row">
              <span class="meta-tag">PDF</span>
              <span class="meta-tag">DYNAMIC</span>
            </div>
            <button class="btn-action primary" (click)="downloadVendorReport()" [disabled]="loadingVendor">
              <span *ngIf="!loadingVendor">Generate Intelligence Summary</span>
              <div *ngIf="loadingVendor" class="btn-loader"></div>
            </button>
          </div>
        </div>

        <!-- Revenue Report -->
        <div class="report-card glass animate-slide-up" style="animation-delay: 0.1s">
          <div class="card-glow success"></div>
          <div class="card-content">
            <div class="icon-orb success">
              <span class="symbol">📈</span>
            </div>
            <div class="info">
              <h3>Financial Analytics</h3>
              <p>Granular synthesis of accounts payable, revenue trajectories, and fiscal settlement compliance.</p>
            </div>
            <div class="meta-row">
              <span class="meta-tag">PDF</span>
              <span class="meta-tag">MULTILAYER</span>
            </div>
            <button class="btn-action success" (click)="downloadRevenueReport()" [disabled]="loadingRevenue">
              <span *ngIf="!loadingRevenue">Extract Fiscal Analytics</span>
              <div *ngIf="loadingRevenue" class="btn-loader"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .report-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    /* Error Banner */
    .error-banner { 
      background: rgba(239, 68, 68, 0.1); 
      border: 1px solid rgba(239, 68, 68, 0.3); 
      border-radius: 16px; 
      padding: 16px 24px; 
      display: flex; 
      align-items: center; 
      gap: 12px; 
      margin-bottom: 32px;
      backdrop-filter: blur(10px);
    }
    .error-icon { font-size: 24px; }
    .error-text { color: #fca5a5; font-weight: 600; font-size: 14px; flex: 1; }
    .btn-dismiss { 
      background: transparent; 
      border: none; 
      color: #fca5a5; 
      font-size: 24px; 
      cursor: pointer; 
      padding: 0 8px;
      line-height: 1;
      transition: all 0.2s;
    }
    .btn-dismiss:hover { color: white; transform: scale(1.2); }

    .reports-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 32px; }

    .report-card { 
      position: relative; 
      background: rgba(30, 41, 59, 0.4); 
      backdrop-filter: blur(24px); 
      border-radius: 40px; 
      overflow: hidden; 
      border: 1px solid rgba(255, 255, 255, 0.05); 
      transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1); 
    }
    .report-card:hover { transform: translateY(-12px) scale(1.02); background: rgba(30, 41, 59, 0.6); border-color: rgba(255, 255, 255, 0.1); box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.4); }

    .card-glow { position: absolute; top: -100px; right: -100px; width: 300px; height: 300px; border-radius: 50%; opacity: 0.15; filter: blur(60px); z-index: 0; }
    .card-glow.primary { background: radial-gradient(circle, #3b82f6 0%, transparent 70%); }
    .card-glow.success { background: radial-gradient(circle, #10b981 0%, transparent 70%); }

    .card-content { position: relative; z-index: 1; padding: 48px; display: flex; flex-direction: column; }

    .icon-orb { width: 72px; height: 72px; border-radius: 24px; display: flex; align-items: center; justify-content: center; margin-bottom: 32px; font-size: 32px; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.3); }
    .icon-orb.primary { background: linear-gradient(135deg, #3b82f6, #1d4ed8); border: 1px solid rgba(255,255,255,0.1); }
    .icon-orb.success { background: linear-gradient(135deg, #10b981, #059669); border: 1px solid rgba(255,255,255,0.1); }
    
    .info h3 { font-size: 28px; font-weight: 850; color: white; margin: 0 0 14px; letter-spacing: -0.5px; }
    .info p { font-size: 16px; color: #94a3b8; line-height: 1.6; margin: 0 0 32px; font-weight: 500; }

    .meta-row { display: flex; gap: 10px; margin-bottom: 40px; }
    .meta-tag { padding: 6px 14px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: #cbd5e1; border-radius: 12px; font-size: 10px; font-weight: 900; letter-spacing: 1px; }

    .btn-action { width: 100%; padding: 20px; border: none; border-radius: 20px; font-weight: 900; font-size: 14px; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); display: flex; align-items: center; justify-content: center; min-height: 60px; text-transform: uppercase; letter-spacing: 0.5px; }
    .btn-action.primary { background: #3b82f6; color: white; }
    .btn-action.primary:hover { background: #2563eb; transform: translateY(-5px); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.5); }
    .btn-action.success { background: #10b981; color: white; }
    .btn-action.success:hover { background: #059669; transform: translateY(-5px); box-shadow: 0 20px 40px -10px rgba(16, 185, 129, 0.5); }
    .btn-action:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; box-shadow: none !important; }

    .btn-loader { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class ReportListComponent {
  loadingVendor = false;
  loadingRevenue = false;
  error: string | null = null;

  constructor(
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) { }

  downloadVendorReport() {
    this.loadingVendor = true;
    this.error = null;
    console.log('Downloading vendor report...');
    this.cdr.detectChanges(); // Force UI update
    
    this.reportService.downloadVendorReport().subscribe({
      next: (blob) => {
        console.log('Vendor report downloaded successfully, size:', blob.size);
        this.reportService.saveFile(blob, 'vendor_summary_report.pdf');
        this.loadingVendor = false;
        this.cdr.detectChanges(); // Force UI update after download
        console.log('Loading state reset');
      },
      error: (err) => {
        console.error('Error downloading vendor report:', err);
        this.error = 'Failed to generate vendor report. Please try again.';
        this.loadingVendor = false;
        this.cdr.detectChanges(); // Force UI update on error
      }
    });
  }

  downloadRevenueReport() {
    this.loadingRevenue = true;
    this.error = null;
    console.log('Downloading revenue report...');
    this.cdr.detectChanges(); // Force UI update
    
    this.reportService.downloadRevenueReport().subscribe({
      next: (blob) => {
        console.log('Revenue report downloaded successfully, size:', blob.size);
        this.reportService.saveFile(blob, 'revenue_report.pdf');
        this.loadingRevenue = false;
        this.cdr.detectChanges(); // Force UI update after download
        console.log('Loading state reset');
      },
      error: (err) => {
        console.error('Error downloading revenue report:', err);
        this.error = 'Failed to generate revenue report. Please try again.';
        this.loadingRevenue = false;
        this.cdr.detectChanges(); // Force UI update on error
      }
    });
  }
}
