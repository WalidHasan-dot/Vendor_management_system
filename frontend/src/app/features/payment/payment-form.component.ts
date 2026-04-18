import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InvoiceService } from '../../core/services/invoice.service';
import { PaymentService } from '../../core/services/payment.service';

@Component({
    selector: 'app-payment-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    template: `
    <div class="procurement-form-container scrollable-content">
      <div class="form-card glass animate-fade-in">
        <div class="form-header">
          <div class="header-icon">💳</div>
          <div class="header-text">
            <h1>Execute Settlement</h1>
            <p>Finalize the financial disbursement protocol for verified invoice <span class="highlight-id">#{{ invoiceId?.substring(0, 8) }}</span></p>
          </div>
        </div>

        <form [formGroup]="paymentForm" (ngSubmit)="onSubmit()" class="premium-form">
          <div class="form-grid">
            <!-- Amount (Readonly or Editable?) -->
            <div class="form-group full-width">
              <label>Settlement Value (USD)</label>
              <div class="input-wrapper">
                <span class="input-icon">$</span>
                <input type="number" formControlName="amount" placeholder="0.00" readonly>
              </div>
              <small class="helper-text">Pre-calculated based on verified invoice liability</small>
            </div>

            <div class="form-group">
              <label>Protocol Timestamp</label>
              <div class="input-wrapper">
                <span class="input-icon">📅</span>
                <input type="datetime-local" formControlName="paymentDate">
              </div>
            </div>

            <div class="form-group">
              <label>Network Protocol (Method)</label>
              <div class="input-wrapper">
                <span class="input-icon">⚙️</span>
                <select formControlName="method">
                  <option value="BANK_TRANSFER">Bank Transfer (SWIFT/SEPA)</option>
                  <option value="CREDIT_CARD">Corporate Credit Line</option>
                  <option value="BLOCKCHAIN">Digital Asset Transfer</option>
                  <option value="ACH">ACH Direct Deposit</option>
                </select>
              </div>
            </div>

            <div class="form-group full-width">
              <label>Transaction Hash / Reference</label>
              <div class="input-wrapper">
                <span class="input-icon">#</span>
                <input type="text" formControlName="transactionReference" placeholder="Enter external txn reference/hash...">
              </div>
              <small class="helper-text">External verification code from the financial network</small>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" routerLink="/invoices" class="btn-secondary">Abort Session</button>
            <button type="submit" [disabled]="paymentForm.invalid || loading" class="btn-primary">
              <span *ngIf="!loading">Execute Disbursement ↗</span>
              <span *ngIf="loading" class="spinner"></span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
    styles: [`
    .procurement-form-container { padding: 48px; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .form-card { width: 100%; max-width: 700px; padding: 56px; border-radius: 42px; background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(40px); border: 1px solid rgba(255, 255, 255, 0.05); box-shadow: 0 40px 80px -20px rgba(0,0,0,0.5); }
    
    .form-header { display: flex; align-items: center; gap: 32px; margin-bottom: 56px; }
    .header-icon { width: 72px; height: 72px; background: rgba(59, 130, 246, 0.1); border-radius: 20px; display: flex; align-items: center; justify-content: center; font-size: 36px; border: 1px solid rgba(59, 130, 246, 0.2); }
    .header-text h1 { margin: 0; font-size: 38px; font-weight: 950; color: #f8fafc; letter-spacing: -1.5px; }
    .header-text p { margin: 8px 0 0; color: #64748b; font-size: 17px; }
    .highlight-id { color: #3b82f6; font-family: 'JetBrains Mono', monospace; font-weight: 900; }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
    .full-width { grid-column: span 2; }
    
    .form-group { display: flex; flex-direction: column; gap: 12px; }
    .form-group label { font-size: 11px; font-weight: 950; color: #475569; text-transform: uppercase; letter-spacing: 2px; padding-left: 4px; }
    
    .input-wrapper { position: relative; display: flex; align-items: center; }
    .input-icon { position: absolute; left: 20px; color: #475569; font-weight: 800; }
    
    input, select { width: 100%; background: rgba(15, 23, 42, 0.3); border: 1px solid rgba(255, 255, 255, 0.05); padding: 18px 24px 18px 52px; border-radius: 18px; color: #f8fafc; font-size: 15px; font-weight: 600; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); outline: none; }
    input:focus, select:focus { border-color: #3b82f6; background: rgba(15, 23, 42, 0.5); box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.1); }
    input[readonly] { background: rgba(255, 255, 255, 0.02); color: #10b981; font-family: 'JetBrains Mono', monospace; cursor: default; }

    .helper-text { font-size: 11px; color: #334155; font-weight: 700; padding-left: 4px; }

    .form-actions { margin-top: 56px; display: flex; gap: 24px; }
    .btn-primary { flex: 2; padding: 20px; background: #3b82f6; color: white; border: none; border-radius: 20px; font-size: 15px; font-weight: 950; cursor: pointer; transition: all 0.4s; box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.4); text-transform: uppercase; letter-spacing: 1px; }
    .btn-primary:hover:not(:disabled) { transform: translateY(-3px); background: #2563eb; box-shadow: 0 25px 50px -10px rgba(59, 130, 246, 0.5); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }
    
    .btn-secondary { flex: 1; padding: 20px; background: rgba(255, 255, 255, 0.03); color: #94a3b8; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; font-size: 14px; font-weight: 800; text-align: center; text-decoration: none; transition: all 0.3s; text-transform: uppercase; }
    .btn-secondary:hover { background: rgba(255, 255, 255, 0.06); color: #f8fafc; }

    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
  `]
})
export class PaymentFormComponent implements OnInit {
    paymentForm: FormGroup;
    invoiceId: string | null = null;
    loading = false;

    constructor(
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private invoiceService: InvoiceService,
        private paymentService: PaymentService
    ) {
        this.paymentForm = this.fb.group({
            invoiceId: ['', Validators.required],
            amount: [0, [Validators.required, Validators.min(0)]],
            paymentDate: [new Date().toISOString().substring(0, 16), Validators.required],
            method: ['BANK_TRANSFER', Validators.required],
            transactionReference: ['', Validators.required]
        });
    }

    ngOnInit() {
        this.invoiceId = this.route.snapshot.paramMap.get('id');
        if (this.invoiceId) {
            this.invoiceService.getById(this.invoiceId).subscribe(res => {
                const invoice = res.data || res;
                this.paymentForm.patchValue({
                    invoiceId: invoice.id,
                    amount: invoice.amount
                });
            });
        }
    }

    onSubmit() {
        if (this.paymentForm.valid) {
            this.loading = true;
            const val = this.paymentForm.value;
            // Convert date to ISO with timezone if needed, or backend handles it
            this.paymentService.create(val).subscribe({
                next: () => {
                    this.router.navigate(['/payments']);
                },
                error: (err) => {
                    this.loading = false;
                    alert('Failed to execute disbursement: ' + (err.error?.message || 'Unknown error'));
                }
            });
        }
    }
}
