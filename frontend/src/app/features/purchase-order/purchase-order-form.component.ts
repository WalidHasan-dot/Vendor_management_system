import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { PurchaseOrderService } from '../../core/services/purchase-order.service';
import { VendorService } from '../../core/services/vendor.service';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-purchase-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="po-form-page scrollable-content">
      <div class="content-viewport animate-fade-in">
        <div class="form-card glass">
          <div class="form-header">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">📦</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Procurement Engine</div>
              <h1>Initiate Order</h1>
              <p>Configure supply parameters and line item specifications for institutional acquisition</p>
            </div>
          </div>

          <form [formGroup]="poForm" (ngSubmit)="onSubmit()" class="intelligence-form">
            <div class="vendor-select-block">
              <label>Designated Supply Partner</label>
              <div class="input-glass">
                <span class="field-symbol">🏢</span>
                <select formControlName="vendorId" (change)="onVendorChange()">
                  <option value="">Authorize Partner Agency...</option>
                  <option *ngFor="let vendor of vendors" [value]="vendor.id">{{ vendor.companyName }}</option>
                </select>
                <div class="input-glow"></div>
              </div>

              <!-- SMART SUGGESTIONS -->
              <div class="suggestions-hub" *ngIf="suggestions.length > 0 && !poForm.get('vendorId')?.value">
                <div class="hub-header">
                  <span class="spark">✨</span>
                  <h4>Smart Partner Suggestions</h4>
                </div>
                <div class="suggestion-strip">
                  <div *ngFor="let s of suggestions" class="suggestion-chip glass" (click)="selectVendor(s.id)">
                    <div class="s-meta">
                      <span class="name">{{ s.companyName }}</span>
                      <span class="rating">⭐ {{ s.averageRating }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="delivery-section">
              <label>Delivery Destination</label>
              <div class="input-glass">
                <span class="field-symbol">📍</span>
                <select formControlName="deliveryType">
                  <option value="ADMIN">ADMIN</option>
                  <option value="USER">USER</option>
                </select>
                <div class="input-glow"></div>
              </div>

              <div *ngIf="poForm.get('deliveryType')?.value === 'USER'" class="user-select-block" style="margin-top: 24px;">
                <label>Select Delivery User</label>
                <div class="input-glass">
                  <span class="field-symbol">👤</span>
                  <select formControlName="deliveryUserId">
                    <option value="">Select a user...</option>
                    <option *ngFor="let u of users" [value]="u.id">{{ u.username }} ({{ u.email }})</option>
                  </select>
                  <div class="input-glow"></div>
                </div>
              </div>
            </div>

            <div class="manifest-section">
              <div class="manifest-header">
                <div class="title-group">
                  <h3>Asset Manifest</h3>
                  <p>Quantified resource allocation</p>
                </div>
                <button type="button" class="btn-add-asset" (click)="addItem()" [disabled]="!poForm.get('vendorId')?.value">
                  <span class="plus">＋</span> Add Asset
                </button>
              </div>

              <div formArrayName="items" class="manifest-list">
                <div *ngFor="let item of items.controls; let i=index" [formGroupName]="i" class="asset-line-card glass animate-slide-up">
                  <div class="asset-grid">
                    <div class="asset-field product">
                      <label>Catalog Item</label>
                      <div class="input-glass">
                        <select formControlName="productId" (change)="onProductChange(i)">
                          <option value="">Identify Asset...</option>
                          <option *ngFor="let prod of filteredProducts" [value]="prod.id">
                            {{ prod.name }} — {{ prod.price | currency }}
                          </option>
                        </select>
                      </div>
                    </div>
                    
                    <div class="asset-metrics">
                      <div class="asset-field quantity">
                        <label>Volume</label>
                        <div class="input-glass">
                          <input type="number" formControlName="quantity" placeholder="1" (input)="calculateTotal()">
                        </div>
                      </div>
                      <div class="asset-field valuation">
                        <label>Unit Value</label>
                        <div class="valuation-display">
                          {{ (items.at(i).get('price')?.value || 0) | currency }}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button type="button" class="btn-expel" (click)="removeItem(i)" title="Remove Asset">✕</button>
                </div>

                <div *ngIf="items.length === 0" class="manifest-void">
                  <span class="void-icon">📊</span>
                  <p>Asset manifest is currently vacant. Authorize a vendor to begin allocation.</p>
                </div>
              </div>
            </div>

            <div class="commitment-footer">
              <div class="aggregate-valuation glass">
                <div class="valuation-meta">
                  <span class="label">Aggregate Commitment</span>
                  <span class="value">{{ poForm.get('totalAmount')?.value | currency }}</span>
                </div>
                <div class="valuation-glow"></div>
              </div>

              <div class="op-actions">
                <button type="button" class="btn-abort" routerLink="/purchase-orders">Discard</button>
                <button type="submit" class="btn-commit" [disabled]="loading || items.length === 0">
                  <span class="btn-label" *ngIf="!loading">Issue Procurement Order</span>
                  <div class="btn-loader" *ngIf="loading"></div>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .po-form-page { padding: 80px 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; display: flex; align-items: flex-start; justify-content: center; }
    
    .form-card { width: 100%; max-width: 1000px; background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(32px); border-radius: 48px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 64px; box-shadow: 0 40px 100px -30px rgba(0,0,0,0.5); }
    
    .form-header { display: flex; align-items: center; gap: 32px; margin-bottom: 56px; }
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 40px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 18px; font-weight: 500; }
    .protocol-badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-radius: 10px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }

    .intelligence-form { display: flex; flex-direction: column; gap: 48px; }
    
    label { font-size: 11px; font-weight: 950; color: #475569; margin-bottom: 12px; margin-left: 4px; display: block; text-transform: uppercase; letter-spacing: 1.5px; }
    
    .input-glass { position: relative; display: flex; align-items: center; }
    .field-symbol { position: absolute; left: 24px; color: #64748b; font-size: 18px; pointer-events: none; z-index: 1; }
    
    input, select {
      width: 100%;
      padding: 18px 24px;
      padding-left: 24px;
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      font-family: inherit;
      font-size: 16px;
      color: white;
      outline: none;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .field-symbol + input, .field-symbol + select { padding-left: 56px; }
    select { appearance: none; cursor: pointer; }
    
    input:focus, select:focus {
      background: rgba(15, 23, 42, 0.6);
      border-color: rgba(59, 130, 246, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 10px 20px -10px rgba(59, 130, 246, 0.3);
    }

    .suggestions-hub { margin-top: 16px; border-radius: 20px; background: rgba(59, 130, 246, 0.05); padding: 20px; border: 1px solid rgba(59, 130, 246, 0.1); }
    .hub-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .hub-header h4 { margin: 0; font-size: 11px; font-weight: 950; color: #3b82f6; text-transform: uppercase; letter-spacing: 1px; }
    .suggestion-strip { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px; }
    .suggestion-chip { cursor: pointer; padding: 10px 18px; border-radius: 12px; white-space: nowrap; transition: all 0.3s; }
    .suggestion-chip:hover { background: rgba(59, 130, 246, 0.2); transform: translateY(-2px); }
    .s-meta .name { font-size: 13px; font-weight: 800; color: #f8fafc; display: block; }
    .s-meta .rating { font-size: 11px; color: #f59e0b; font-weight: 700; }

    .manifest-section { display: flex; flex-direction: column; gap: 24px; }
    .manifest-header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .title-group h3 { margin: 0; font-size: 24px; font-weight: 950; color: #f8fafc; letter-spacing: -1px; }
    .title-group p { margin: 4px 0 0; color: #475569; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
    
    .btn-add-asset { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); padding: 12px 24px; border-radius: 16px; font-weight: 900; font-size: 13px; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; gap: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
    .btn-add-asset:hover:not(:disabled) { background: #3b82f6; color: white; transform: translateY(-2px); }
    .btn-add-asset:disabled { opacity: 0.3; cursor: not-allowed; }

    .manifest-list { display: flex; flex-direction: column; gap: 20px; }
    .asset-line-card { position: relative; background: rgba(15, 23, 42, 0.3); border: 1px solid rgba(255,255,255,0.03); border-radius: 28px; padding: 28px; }
    .asset-line-card:hover { border-color: rgba(255,255,255,0.08); background: rgba(15, 23, 42, 0.4); }

    .asset-grid { display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: flex-end; }
    .asset-metrics { display: flex; gap: 24px; align-items: flex-end; }
    .valuation-display { padding: 18px 24px; background: rgba(255,255,255,0.03); border-radius: 20px; color: #34d399; font-weight: 950; font-size: 16px; min-width: 140px; text-align: center; border: 1px solid rgba(255,255,255,0.05); }

    .btn-expel { position: absolute; top: 12px; right: 12px; width: 34px; height: 34px; border-radius: 10px; border: none; background: rgba(239, 68, 68, 0.1); color: #f87171; cursor: pointer; transition: all 0.3s; font-size: 16px; opacity: 0; }
    .asset-line-card:hover .btn-expel { opacity: 1; }
    .btn-expel:hover { background: #ef4444; color: white; transform: rotate(90deg); }

    .manifest-void { padding: 60px 0; text-align: center; background: rgba(0,0,0,0.1); border-radius: 32px; border: 2px dashed rgba(255,255,255,0.02); }
    .void-icon { font-size: 48px; display: block; margin-bottom: 16px; filter: grayscale(1); opacity: 0.2; }
    .manifest-void p { color: #475569; font-weight: 600; font-size: 15px; max-width: 300px; margin: 0 auto; line-height: 1.5; }

    .commitment-footer { display: flex; flex-direction: column; gap: 40px; margin-top: 16px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 48px; }
    
    .aggregate-valuation { position: relative; padding: 32px 40px; border-radius: 32px; background: rgba(16, 185, 129, 0.05); overflow: hidden; border: 1px solid rgba(16, 185, 129, 0.1); }
    .valuation-meta { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; }
    .valuation-meta .label { color: #475569; font-weight: 950; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; }
    .valuation-meta .value { color: #34d399; font-size: 40px; font-weight: 950; letter-spacing: -2px; }
    .valuation-glow { position: absolute; top: -100%; right: -20%; width: 300px; height: 300px; background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%); filter: blur(40px); }

    .op-actions { display: flex; gap: 24px; }
    .btn-abort { flex: 1; padding: 18px; background: rgba(255, 255, 255, 0.02); color: #94a3b8; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; font-weight: 900; cursor: pointer; transition: all 0.3s; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
    .btn-abort:hover { background: rgba(255, 255, 255, 0.05); color: white; transform: translateY(-2px); }
    
    .btn-commit { flex: 2; padding: 18px; background: #3b82f6; color: white; border: none; border-radius: 20px; font-weight: 950; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); font-size: 14px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; }
    .btn-commit:hover:not(:disabled) { background: #2563eb; transform: translateY(-5px); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.5); }
    .btn-commit:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-loader { width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class PurchaseOrderFormComponent implements OnInit {
  poForm: FormGroup;
  loading = false;
  vendors: any[] = [];
  allProducts: any[] = [];
  filteredProducts: any[] = [];
  suggestions: any[] = [];
  users: any[] = [];

  constructor(
    private fb: FormBuilder,
    private poService: PurchaseOrderService,
    private vendorService: VendorService,
    private productService: ProductService,
    private userService: UserService,
    private router: Router
  ) {
    this.poForm = this.fb.group({
      vendorId: ['', Validators.required],
      totalAmount: [0],
      status: ['DRAFT'],
      deliveryType: ['ADMIN', Validators.required],
      deliveryUserId: [null],
      items: this.fb.array([])
    });
  }

  ngOnInit() {
    this.vendorService.getAll().subscribe(data => this.vendors = data);
    this.vendorService.getSuggestions().subscribe(res => this.suggestions = res.data);
    this.userService.getAllUsers().subscribe(users => this.users = users);

    this.poForm.get('deliveryType')?.valueChanges.subscribe(val => {
      const deliveryUserCtrl = this.poForm.get('deliveryUserId');
      if (val === 'USER') {
        deliveryUserCtrl?.setValidators([Validators.required]);
      } else {
        deliveryUserCtrl?.clearValidators();
        deliveryUserCtrl?.setValue(null);
      }
      deliveryUserCtrl?.updateValueAndValidity();
    });
  }

  selectVendor(id: string) {
    this.poForm.patchValue({ vendorId: id });
    this.onVendorChange();
  }

  get items() { return this.poForm.get('items') as FormArray; }

  addItem() {
    const itemForm = this.fb.group({
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price: [0]
    });
    this.items.push(itemForm);
  }

  removeItem(index: number) {
    this.items.removeAt(index);
    this.calculateTotal();
  }

  onVendorChange() {
    const vendorId = this.poForm.get('vendorId')?.value;
  
    if (!vendorId) return;
  
    this.productService.getByVendor(vendorId).subscribe((products: any[]) => {
      this.filteredProducts = products;
    });
  
    this.items.clear();
    this.calculateTotal();
  }

  onProductChange(index: number) {
    const item = this.items.at(index);
    const productId = item.get('productId')?.value;
    const product = this.filteredProducts.find(p => p.id === productId);
    if (product) {
      item.patchValue({ price: product.price });
    }
    this.calculateTotal();
  }

  calculateTotal() {
    let total = 0;
    this.items.controls.forEach(control => {
      const g = control as FormGroup;
      total += (g.get('quantity')?.value || 0) * (g.get('price')?.value || 0);
    });
    this.poForm.patchValue({ totalAmount: total });
  }

  onSubmit() {
    if (this.poForm.invalid) return;
    this.loading = true;
    this.poService.create(this.poForm.value).subscribe({
      next: () => this.router.navigate(['/purchase-orders']),
      error: () => this.loading = false
    });
  }
}
