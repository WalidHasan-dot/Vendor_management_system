import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';

@Component({
  selector: 'app-purchase-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="request-page scrollable-content">
      <div class="content-viewport">
        <div class="card glass">
          <h1>Create Purchase Request</h1>
          <p>Submit a simple requisition for operational needs.</p>

          <form (ngSubmit)="submit()" #f="ngForm">
            <label>Product name</label>
            <input type="text" name="productName" [(ngModel)]="model.productName" required />

            <label>Quantity</label>
            <input type="number" name="quantity" [(ngModel)]="model.quantity" min="1" required />

            <label>Required date</label>
            <input type="date" name="requiredDate" [(ngModel)]="model.requiredDate" />

            <label>Purpose</label>
            <textarea name="purpose" [(ngModel)]="model.purpose" rows="3" placeholder="Context or reason for this requisition..."></textarea>

            <label>Priority</label>
            <div class="priority-selector">
              <label *ngFor="let p of priorities" class="priority-chip" [class.selected]="model.priority === p" [ngClass]="p.toLowerCase()">
                <input type="radio" name="priority" [value]="p" [(ngModel)]="model.priority" />
                {{ p }}
              </label>
            </div>

            <div class="actions">
              <button type="button" class="btn-secondary" routerLink="/purchase-orders">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="loading || !f.form.valid">
                {{ loading ? 'Submitting...' : 'Submit Request' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .request-page { padding: 48px; min-height: 100vh; font-family: 'Outfit', sans-serif; }
    .card { max-width: 520px; margin: 0 auto; background: rgba(15,23,42,0.85); border-radius: 24px; padding: 28px 32px; border: 1px solid rgba(148,163,184,0.3); }
    h1 { margin: 0 0 6px; font-size: 26px; font-weight: 900; color: #e5e7eb; }
    p { margin: 0 0 20px; color: #9ca3af; font-size: 14px; }
    label { display: block; margin-top: 20px; margin-bottom: 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; font-weight: 900; }
    input, textarea { width: 100%; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); background: rgba(15,23,42,0.4); color: #f8fafc; padding: 14px 18px; font-size: 15px; transition: all 0.3s; }
    input:focus, textarea:focus { border-color: #3b82f6; background: rgba(15,23,42,0.6); box-shadow: 0 0 20px rgba(59,130,246,0.15); outline: none; }
    textarea { resize: vertical; }

    .priority-selector { display: flex; gap: 10px; margin-top: 8px; flex-wrap: wrap; }
    .priority-chip { 
      position: relative; 
      padding: 8px 16px; 
      border-radius: 12px; 
      background: rgba(255,255,255,0.03); 
      border: 1px solid rgba(255,255,255,0.05); 
      cursor: pointer; 
      font-size: 11px; 
      font-weight: 900; 
      color: #94a3b8; 
      transition: all 0.3s; 
      text-transform: uppercase;
      margin: 0 !important;
    }
    .priority-chip input { position: absolute; opacity: 0; pointer-events: none; }
    .priority-chip.selected { border-color: #3b82f6; background: rgba(59,130,246,0.1); color: #3b82f6; box-shadow: 0 10px 20px rgba(59,130,246,0.1); }
    
    .priority-chip.low.selected { border-color: #94a3b8; color: #94a3b8; background: rgba(148,163,184,0.1); }
    .priority-chip.medium.selected { border-color: #3b82f6; color: #3b82f6; background: rgba(59,130,246,0.1); }
    .priority-chip.high.selected { border-color: #f59e0b; color: #f59e0b; background: rgba(245,158,11,0.1); }
    .priority-chip.urgent.selected { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.1); }

    .actions { display: flex; justify-content: flex-end; gap: 16px; margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.05); }
    .btn-primary { background: #3b82f6; color: white; padding: 14px 28px; border-radius: 16px; border: none; font-weight: 900; font-size: 14px; cursor: pointer; transition: all 0.4s; box-shadow: 0 20px 40px -10px rgba(59,130,246,0.4); }
    .btn-primary:hover:not(:disabled) { background: #2563eb; transform: translateY(-3px); box-shadow: 0 25px 50px -10px rgba(59,130,246,0.5); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-secondary { background: transparent; color: #64748b; padding: 14px 24px; font-weight: 900; font-size: 14px; border: none; cursor: pointer; transition: all 0.3s; }
    .btn-secondary:hover { color: #f8fafc; }
  `]
})
export class PurchaseRequestFormComponent {
  model: any = {
    productName: '',
    quantity: 1,
    requiredDate: '',
    purpose: '',
    priority: 'MEDIUM'
  };
  priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  loading = false;

  constructor(
    private poService: PurchaseOrderService,
    private router: Router
  ) { }

  submit() {
    if (!this.model.productName || !this.model.quantity) {
      return;
    }
    this.loading = true;
    this.poService.createRequest(this.model).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/purchase-orders']);
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}

