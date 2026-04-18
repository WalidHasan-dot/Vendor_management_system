import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { InvoiceService } from '../../core/services/invoice.service';

@Component({
  selector: 'app-vendor-invoice-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="invoice-page scrollable-content">
      <div class="content-viewport">
        <div class="header-section animate-fade-in">
          <div class="title-intelligence">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">📄</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Finance Vector</div>
              <h1>Submit Operational Invoice</h1>
              <p>Generate and transmit fiscal documentation for requisition sequence <span class="highlight-id">#{{ poId.substring(0,8).toUpperCase() }}</span></p>
            </div>
          </div>
          <button class="btn-portal" [routerLink]="['/purchase-orders']">Back to Registry</button>
        </div>

        <div class="form-container glass animate-slide-up">
          <div class="form-grid">
            <div class="form-section">
              <div class="section-header">
                <span class="step-num">01</span>
                <h3>Invoice Metadata</h3>
              </div>
              
              <div class="input-group">
                <label>Invoice Number</label>
                <div class="input-wrapper">
                  <span class="input-icon">#</span>
                  <input type="text" [(ngModel)]="invoice.invoiceNumber" name="invoiceNumber" placeholder="INV-2024-001" required>
                </div>
                <p class="input-help">Unique identifier for this fiscal document</p>
              </div>

              <div class="input-group">
                <label>Issue Date</label>
                <div class="input-wrapper">
                  <span class="input-icon">📅</span>
                  <input type="date" [(ngModel)]="invoice.issueDate" name="issueDate" required>
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-header">
                <span class="step-num">02</span>
                <h3>Fiscal Allocation</h3>
              </div>

              <div class="input-group">
                <label>Total Amount (USD)</label>
                <div class="input-wrapper">
                  <span class="input-icon">$</span>
                  <input type="number" [(ngModel)]="invoice.amount" name="amount" required step="0.01">
                </div>
                <p class="input-help">Aggregate fiscal value for all delivered items</p>
              </div>

              <div class="input-group">
                <label>Invoice Fiscal Artifact (PDF)</label>
                <div class="input-wrapper">
                  <span class="input-icon">📎</span>
                  <input type="file" (change)="onFileSelected($event)" accept="application/pdf">
                </div>
                <p class="input-help">Select the verified PDF artifact for transmission</p>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <div class="summary-card">
              <div class="sub-label">Aggregate Allocation</div>
              <div class="total-value">{{ invoice.amount | currency }}</div>
            </div>
            <button class="btn-execute" (click)="submitInvoice()" [disabled]="isSubmitting">
              <span class="plus">↑</span> {{ isSubmitting ? 'Transmitting...' : 'Transmit Invoice Sequence' }}
            </button>
          </div>
        </div>

        <div class="po-preview glass animate-slide-up" style="animation-delay: 0.1s">
            <h3>Reference Purchase Order Details</h3>
            <div class="preview-grid">
                <div class="item">
                    <span class="label">Vendor</span>
                    <span class="val">{{ po?.vendorName }}</span>
                </div>
                <div class="item">
                    <span class="label">PO Status</span>
                    <span class="val">{{ po?.status }}</span>
                </div>
                <div class="item">
                   <span class="label">Allocated Total</span>
                   <span class="val">{{ po?.totalAmount | currency }}</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .invoice-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 48px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    .intel-orb { position: relative; width: 64px; height: 64px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px dashed #10b981; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 64px; height: 64px; background: rgba(16, 185, 129, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 36px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 17px; font-weight: 500; }
    .highlight-id { color: #10b981; font-weight: 800; }

    .btn-portal { padding: 12px 24px; border-radius: 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); color: #cbd5e1; font-weight: 900; font-size: 13px; cursor: pointer; transition: all 0.3s; }
    .btn-portal:hover { background: rgba(255,255,255,0.08); color: white; }

    .form-container { background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255,255,255,0.05); padding: 56px; margin-bottom: 32px; box-shadow: 0 40px 100px -30px rgba(0,0,0,0.5); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; }
    
    .section-header { display: flex; align-items: center; gap: 16px; margin-bottom: 40px; }
    .step-num { font-size: 12px; font-weight: 900; color: #10b981; padding: 6px 12px; background: rgba(16, 185, 129, 0.1); border-radius: 10px; border: 1px solid rgba(16, 185, 129, 0.2); }
    .section-header h3 { margin: 0; font-size: 22px; font-weight: 900; color: #f8fafc; }

    .input-group { margin-bottom: 32px; }
    .input-group label { display: block; font-size: 11px; font-weight: 950; color: #475569; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
    .input-wrapper { display: flex; align-items: center; background: rgba(15, 23, 42, 0.3); border: 2px solid rgba(255,255,255,0.03); border-radius: 20px; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .input-wrapper:focus-within { border-color: #10b981; background: rgba(15, 23, 42, 0.5); box-shadow: 0 0 30px rgba(16, 185, 129, 0.15); }
    .input-icon { padding: 18px 24px; font-size: 20px; color: #475569; border-right: 1px solid rgba(255,255,255,0.05); }
    .input-wrapper input { background: transparent; border: none; padding: 18px 24px; color: #f8fafc; font-size: 16px; font-weight: 600; outline: none; width: 100%; font-family: 'Inter', sans-serif; }
    .input-help { margin: 10px 0 0; font-size: 12px; font-weight: 700; color: #334155; }

    .form-actions { margin-top: 56px; padding-top: 48px; border-top: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center; }
    .summary-card .sub-label { font-size: 11px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 1.5px; }
    .total-value { font-size: 32px; font-weight: 950; color: #10b981; letter-spacing: -1px; }

    .btn-execute { background: #10b981; color: white; border: none; padding: 18px 48px; border-radius: 24px; font-weight: 950; font-size: 15px; letter-spacing: 1px; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 20px 40px -10px rgba(16, 185, 129, 0.4); display: flex; align-items: center; gap: 14px; }
    .btn-execute:hover:not(:disabled) { transform: translateY(-5px); box-shadow: 0 30px 60px -15px rgba(16, 185, 129, 0.6); background: #059669; }
    .btn-execute:disabled { opacity: 0.5; filter: grayscale(1); cursor: not-allowed; }

    .po-preview { background: rgba(30, 41, 59, 0.2); backdrop-filter: blur(24px); border-radius: 32px; border: 1px solid rgba(255,255,255,0.05); padding: 32px 48px; }
    .po-preview h3 { font-size: 14px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 24px; }
    .preview-grid { display: flex; gap: 48px; }
    .preview-grid .item { display: flex; flex-direction: column; gap: 6px; }
    .preview-grid .label { font-size: 11px; font-weight: 900; color: #334155; text-transform: uppercase; }
    .preview-grid .val { font-size: 16px; font-weight: 800; color: #94a3b8; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }

    @media (max-width: 1000px) { .form-grid { grid-template-columns: 1fr; gap: 40px; } }
  `]
})
export class VendorInvoiceFormComponent implements OnInit {
  poId: string = '';
  po: any;
  invoice: any = {
    purchaseOrderId: '',
    invoiceNumber: '',
    amount: 0,
    issueDate: new Date().toISOString().substring(0, 10),
    invoiceFileUrl: ''
  };
  isSubmitting = false;
  selectedFile: File | null = null;

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private poService: PurchaseOrderService,
    private invoiceService: InvoiceService
  ) { }

  ngOnInit() {
    this.poId = this.route.snapshot.params['id'];
    this.invoice.purchaseOrderId = this.poId;
    this.loadPo();
  }

  loadPo() {
    this.poService.getById(this.poId).subscribe(data => {
      this.po = data;
      this.invoice.amount = data.totalAmount;
    });
  }

  submitInvoice() {
    if (!this.invoice.invoiceNumber || !this.invoice.amount) {
      alert('Please fill mandatory fields');
      return;
    }
    this.isSubmitting = true;

    // Submitting JSON for the endpoint `POST /api/invoices/vendor-submit`
    const request = this.invoiceService.vendorSubmit(this.invoice);

    request.subscribe({
      next: () => {
        alert('Invoice submitted successfully');
        this.router.navigate(['/purchase-orders']);
      },
      error: (err) => {
        alert('Error: ' + (err.error?.message || 'Transaction failed'));
        this.isSubmitting = false;
      }
    });
  }
}
