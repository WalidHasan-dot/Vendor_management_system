import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PaymentService } from '../../core/services/payment.service';

@Component({
  selector: 'app-payment-payslip',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="payslip-page scrollable-content">
      <div class="content-viewport">
        
        <!-- Debug Info -->
        <!-- <div style="position: fixed; top: 10px; right: 10px; background: rgba(0,0,0,0.8); color: white; padding: 10px; border-radius: 8px; z-index: 9999; font-size: 12px;">
          loading: {{loading}}<br>
          error: {{error}}<br>
          payslip: {{payslip ? 'exists' : 'null'}}<br>
          vendorName: {{payslip?.vendorName}}
        </div> -->
        
        <!-- Loading State -->
        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading payslip...</p>
        </div>

        <!-- Error State -->
        <div *ngIf="error && !loading" class="error-state">
          <div class="error-icon">⚠️</div>
          <h2>Error</h2>
          <p>{{ error }}</p>
          <button class="btn-outline" [routerLink]="['/payments']">← Back to Payments</button>
        </div>

        <!-- Payslip Content -->
        <div *ngIf="!loading && !error && payslip">
          <div class="no-print controls">
             <button class="btn-outline" [routerLink]="['/payments']">← Back to Ledger</button>
          </div>

          <div class="payslip-card glass fade-in shadow-2xl">
            <div class="header">
              <div class="brand-info">
                 <div class="logo">VMS</div>
                 <h1>Financial Payslip</h1>
              </div>
              <div class="meta-info">
                <span class="ref">System Reference: {{ payslip.payslipReference }}</span>
                <button class="btn-download no-print" (click)="printSlip()" title="Print or Save as PDF">
                  <span class="icon">🖨️</span> Print / Save PDF
                </button>
              </div>
            </div>

            <hr class="divider">

            <div class="info-grid">
              <div class="section">
                <h2>Vendor</h2>
                <div class="row">
                  <span class="label">Entity Name</span>
                  <span class="value">{{ payslip.vendorName }}</span>
                </div>
              </div>

              <div class="section">
                <h2>Reference Context</h2>
                <div class="row">
                  <span class="label">Invoice ID</span>
                  <span class="value accent">#{{ payslip.invoiceId?.substring(0,8).toUpperCase() }}</span>
                </div>
                <div class="row">
                  <span class="label">Order Context</span>
                  <span class="value accent">#{{ payslip.purchaseOrderId?.substring(0,8).toUpperCase() }}</span>
                </div>
              </div>
            </div>

            <div class="items-section" *ngIf="payslip.items && payslip.items.length > 0">
              <h2>Product Details</h2>
              <div class="items-table">
                 <table>
                    <thead>
                      <tr>
                        <th>Product / Service</th>
                        <th class="text-right">Qty</th>
                        <th class="text-right">Unit Price</th>
                        <th class="text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let item of payslip.items">
                         <td>
                            <div class="p-name">{{ item.productName }}</div>
                            <div class="p-desc">{{ item.productDescription }}</div>
                         </td>
                         <td class="text-right">{{ item.quantity }}</td>
                         <td class="text-right">{{ item.price | currency }}</td>
                         <td class="text-right font-bold">{{ (item.quantity * item.price) | currency }}</td>
                      </tr>
                    </tbody>
                 </table>
              </div>
            </div>

            <div class="settlement-summary">
              <h2>Settlement Details</h2>
              <div class="summary-card">
                <div class="row total">
                  <span class="label">Grand Aggregate Total</span>
                  <span class="value amount">{{ payslip.paymentAmount | currency }}</span>
                </div>
                <div class="metrics">
                  <div class="metric">
                    <span class="m-label">Method</span>
                    <span class="m-value">{{ payslip.paymentMethod }}</span>
                  </div>
                  <div class="metric">
                    <span class="m-label">Timestamp</span>
                    <span class="m-value">{{ payslip.paymentDate | date:'medium' }}</span>
                  </div>
                  <div class="metric">
                    <span class="m-label">Transaction ID</span>
                    <span class="m-value font-mono">{{ payslip.transactionReference }}</span>
                  </div>
                </div>
              </div>
            </div>

            <footer class="payslip-footer">
               <p>This is a computer-generated document. No signature required.</p>
               <p class="timestamp">Generated at: {{ now | date:'medium' }}</p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payslip-page { padding: 40px 20px; min-height: 100vh; font-family: 'Inter', system-ui, sans-serif; background: #0f172a; }
    .controls { max-width: 800px; margin: 0 auto 20px; }
    .btn-outline { background: transparent; color: #94a3b8; border: 1px solid rgba(148,163,184,0.3); padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .btn-outline:hover { background: rgba(255,255,255,0.05); color: white; }

    /* Loading State */
    .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; gap: 20px; }
    .spinner { width: 48px; height: 48px; border: 4px solid rgba(59, 130, 246, 0.2); border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading-state p { color: #94a3b8; font-size: 16px; font-weight: 600; }

    /* Error State */
    .error-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; gap: 16px; text-align: center; padding: 40px; }
    .error-icon { font-size: 64px; }
    .error-state h2 { color: #f8fafc; font-size: 24px; font-weight: 800; margin: 0; }
    .error-state p { color: #94a3b8; font-size: 16px; max-width: 500px; line-height: 1.6; }

    .payslip-card { max-width: 800px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 48px; color: #1e293b; position: relative; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    .brand-info { display: flex; align-items: center; gap: 16px; }
    .logo { width: 44px; height: 44px; background: #3b82f6; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 20px; }
    .header h1 { margin: 0; font-size: 28px; font-weight: 900; color: #0f172a; }
    .meta-info { text-align: right; display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
    .ref { font-size: 13px; color: #64748b; font-weight: 600; }
    .btn-download { background: #0f172a; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 700; font-size: 13px; cursor: pointer; transition: all 0.2s; }
    .btn-download:hover { background: #334155; transform: scale(1.02); }

    .divider { border: 0; border-top: 2px solid #f1f5f9; margin-bottom: 32px; }
    
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
    .section h2 { font-size: 11px; text-transform: uppercase; color: #94a3b8; letter-spacing: 1.5px; margin-bottom: 12px; font-weight: 800; }
    .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .label { color: #64748b; font-weight: 500; }
    .value { font-weight: 700; color: #1e293b; }
    .accent { color: #3b82f6; }

    .items-section { margin-bottom: 40px; }
    .items-table { width: 100%; border: 1px solid #f1f5f9; border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f8fafc; padding: 12px 16px; text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 1px; }
    td { padding: 16px; border-top: 1px solid #f1f5f9; }
    .p-name { font-weight: 700; color: #1e293b; margin-bottom: 2px; }
    .p-desc { font-size: 12px; color: #64748b; }
    .text-right { text-align: right; }
    .font-bold { font-weight: 800; }

    .settlement-summary h2 { font-size: 11px; text-transform: uppercase; color: #94a3b8; letter-spacing: 1.5px; margin-bottom: 12px; font-weight: 800; }
    .summary-card { background: #f8fafc; border-radius: 12px; padding: 24px; border: 1px solid #f1f5f9; }
    .row.total { border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 16px; }
    .row.total .label { font-size: 16px; font-weight: 800; color: #0f172a; }
    .row.total .value { font-size: 24px; font-weight: 950; color: #10b981; }
    .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .metric { display: flex; flex-direction: column; gap: 4px; }
    .m-label { font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; }
    .m-value { font-weight: 700; color: #1e293b; font-size: 14px; }
    .font-mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; }

    .payslip-footer { margin-top: 48px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 24px; color: #94a3b8; font-size: 12px; }
    .timestamp { margin-top: 8px; font-style: italic; }

    @media print {
      /* Hide everything except the payslip card */
      body * {
        visibility: hidden;
      }
      
      .payslip-page,
      .payslip-page *,
      .payslip-card,
      .payslip-card * {
        visibility: visible;
      }
      
      .payslip-page {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        padding: 20px;
        background: white;
        min-height: auto;
      }
      
      .content-viewport {
        padding: 0;
        margin: 0;
      }
      
      .payslip-card {
        box-shadow: none;
        border: 1px solid #e2e8f0;
        max-width: 100%;
        padding: 30px;
        margin: 0;
        background: white;
        position: relative;
        page-break-inside: avoid;
      }
      
      /* Hide non-printable elements */
      .no-print,
      .controls,
      .btn-download {
        display: none !important;
      }
      
      /* Ensure proper page breaks */
      .header,
      .info-grid,
      .items-section,
      .settlement-summary,
      .payslip-footer {
        page-break-inside: avoid;
      }
      
      /* Optimize for printing */
      .payslip-card h1 {
        color: #0f172a !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .logo {
        background: #3b82f6 !important;
        color: white !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .accent {
        color: #3b82f6 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .amount {
        color: #10b981 !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }

    .fade-in { animation: fadeIn 0.5s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class PaymentPayslipComponent implements OnInit {
  payslip: any;
  now = new Date();
  error: string | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('PaymentPayslipComponent initialized with ID:', id);
    
    if (!id) { 
      this.error = 'No payment ID provided';
      this.loading = false;
      console.error('No payment ID in route');
      return; 
    }
    
    this.paymentService.getPayslipMetadata(id).subscribe({
      next: (res) => {
        console.log('Payslip metadata received:', res);
        console.log('Response type:', typeof res);
        console.log('Has vendorName?', !!res?.vendorName);
        
        // Ensure we have valid data
        if (res && res.vendorName) {
          this.payslip = res;
          this.loading = false;
          console.log('Payslip set successfully, loading=false');
          // Force change detection
          this.cdr.detectChanges();
        } else {
          console.error('Invalid payslip data structure:', res);
          this.error = 'Invalid payslip data received';
          this.loading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('Error loading payslip:', err);
        this.error = err.error?.message || 'Failed to load payslip. Please try again.';
        this.loading = false;
        console.log('Error state set, loading=false');
        this.cdr.detectChanges();
      }
    });
  }

  printSlip() {
    console.log('Initiating print/PDF download...');
    // Small delay to ensure the UI updates before printing
    setTimeout(() => {
      window.print();
    }, 100);
  }
}
