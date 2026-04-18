import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';


@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="product-form-page scrollable-content">
      <div class="content-viewport animate-fade-in">
        <div class="form-card glass">
          <div class="form-header">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">📦</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">{{ isEditMode ? 'Asset Update' : 'Asset Registration' }}</div>
              <h1>{{ isEditMode ? 'Refine' : 'Catalog' }} Product</h1>
              <p>Document technical specifications and valuation in the central database</p>
            </div>
          </div>
          
          <form [formGroup]="productForm" (ngSubmit)="onSubmit()" class="intelligence-form">
            <div class="form-grid">
              <div class="form-field full">
                <label>Product Designation</label>
                <div class="input-glass">
                  <span class="field-symbol">🏷️</span>
                  <input type="text" formControlName="name" placeholder="Enter formal designation..." 
                    [ngClass]="{ 'error': submitted && f['name'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['name'].errors">Entry required for designation</span>
              </div>
              
              <div class="form-field full">
                <label>Technical Description</label>
                <div class="input-glass">
                  <textarea formControlName="description" placeholder="Provide detailed technical overview..."></textarea>
                  <div class="input-glow"></div>
                </div>
              </div>

              <div class="form-field">
                <label>Unit Valuation (USD)</label>
                <div class="input-glass">
                  <span class="field-symbol">$</span>
                  <input type="number" formControlName="price" placeholder="0.00"
                    [ngClass]="{ 'error': submitted && f['price'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['price'].errors">Numerical valuation required</span>
              </div>


            </div>

            <div class="form-control-block">
              <button type="button" class="btn-cancel" routerLink="/products">Dismiss</button>
              <button type="submit" class="btn-execute" [disabled]="loading">
                <span class="btn-label" *ngIf="!loading">{{ isEditMode ? 'Authorize Update' : 'Commit to Catalog' }}</span>
                <div class="btn-loader" *ngIf="loading"></div>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-form-page { padding: 80px 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; display: flex; align-items: flex-start; justify-content: center; }
    
    .form-card { width: 100%; max-width: 860px; background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(32px); border-radius: 48px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 64px; box-shadow: 0 40px 100px -30px rgba(0,0,0,0.5); }
    
    .form-header { display: flex; align-items: center; gap: 32px; margin-bottom: 56px; }
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 40px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 18px; font-weight: 500; }
    .protocol-badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-radius: 10px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }

    .intelligence-form { display: flex; flex-direction: column; gap: 40px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
    .form-field.full { grid-column: span 2; }

    label { font-size: 11px; font-weight: 950; color: #475569; margin-bottom: 12px; margin-left: 4px; display: block; text-transform: uppercase; letter-spacing: 1.5px; }
    
    .input-glass { position: relative; display: flex; align-items: center; }
    .field-symbol { position: absolute; left: 24px; color: #64748b; font-size: 18px; pointer-events: none; z-index: 1; }
    
    input, textarea, select {
      width: 100%;
      padding: 18px 24px;
      padding-left: 56px;
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      font-family: inherit;
      font-size: 16px;
      color: white;
      outline: none;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    textarea { min-height: 120px; padding-left: 24px; resize: vertical; }
    select { appearance: none; cursor: pointer; }
    
    input:focus, textarea:focus, select:focus {
      background: rgba(15, 23, 42, 0.6);
      border-color: rgba(59, 130, 246, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 10px 20px -10px rgba(59, 130, 246, 0.3);
    }
    
    input.error, select.error { border-color: rgba(239, 68, 68, 0.4); }
    .error-signal { color: #f87171; font-size: 11px; font-weight: 800; margin-top: 8px; margin-left: 8px; display: block; }

    .form-control-block { display: flex; gap: 24px; margin-top: 16px; }
    
    .btn-cancel { flex: 1; padding: 18px; background: rgba(255, 255, 255, 0.02); color: #94a3b8; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; font-weight: 900; cursor: pointer; transition: all 0.3s; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
    .btn-cancel:hover { background: rgba(255, 255, 255, 0.05); color: white; transform: translateY(-2px); }
    
    .btn-execute { flex: 2; padding: 18px; background: #3b82f6; color: white; border: none; border-radius: 20px; font-weight: 950; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); font-size: 14px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; }
    .btn-execute:hover:not(:disabled) { background: #2563eb; transform: translateY(-5px); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.5); }
    .btn-execute:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-loader { width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
  `]
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  loading = false;
  submitted = false;
  isEditMode = false;
  id: string | null = null;


  constructor(
    private formBuilder: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.productForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {

    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.isEditMode = true;
      this.productService.getById(this.id).subscribe(product => {
        this.productForm.patchValue(product);
      });
    }
  }



  get f() { return this.productForm.controls; }

  onSubmit() {
    this.submitted = true;
    if (this.productForm.invalid) return;

    this.loading = true;
    if (this.isEditMode && this.id) {
      this.productService.update(this.id, this.productForm.value).subscribe({
        next: () => this.router.navigate(['/products']),
        error: () => this.loading = false
      });
    } else {
      this.productService.create(this.productForm.value).subscribe({
        next: () => this.router.navigate(['/products']),
        error: () => this.loading = false
      });
    }
  }
}
