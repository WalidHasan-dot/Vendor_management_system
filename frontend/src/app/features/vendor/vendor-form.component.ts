import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { VendorService } from '../../core/services/vendor.service';

@Component({
  selector: 'app-vendor-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="vendor-form-page scrollable-content">
      <div class="content-viewport animate-fade-in">
        <div class="form-card glass">
          <div class="form-header">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">🏢</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Strategy Partner Registration</div>
              <h1>{{ isEditMode ? 'Modify' : 'Initiate' }} Profile</h1>
              <p>{{ isEditMode ? 'Update existing corporation details and operational status' : 'Register a new strategic partner into the ecosystem' }}</p>
            </div>
          </div>

          <form [formGroup]="vendorForm" (ngSubmit)="onSubmit()" class="intelligence-form">
            <div class="form-grid">
              <div class="form-field">
                <label>Corporation Identity</label>
                <div class="input-glass">
                  <span class="field-symbol">🏢</span>
                  <input type="text" formControlName="companyName" placeholder="Global Logistics Corp" [ngClass]="{ 'error': submitted && f['companyName'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['companyName'].errors">Identity required</span>
              </div>
              
              <div class="form-field">
                <label>Lead Representative</label>
                <div class="input-glass">
                  <span class="field-symbol">👤</span>
                  <input type="text" formControlName="contactPerson" placeholder="Johnathan Smith">
                  <div class="input-glow"></div>
                </div>
              </div>

              <div class="form-field">
                <label>Corporate Communication</label>
                <div class="input-glass">
                  <span class="field-symbol">✉️</span>
                  <input type="email" formControlName="email" placeholder="partners@glc.com" [ngClass]="{ 'error': submitted && f['email'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['email'].errors">Valid email required</span>
              </div>

              <div class="form-field">
                <label>Direct Contact Line</label>
                <div class="input-glass">
                  <span class="field-symbol">📞</span>
                  <input type="text" formControlName="phone" placeholder="+1 (234) 567-890">
                  <div class="input-glow"></div>
                </div>
              </div>

              <div class="form-field full">
                <label>Operational Headquarters</label>
                <div class="input-glass">
                  <span class="field-symbol">📍</span>
                  <textarea formControlName="address" placeholder="Primary business address and region..."></textarea>
                  <div class="input-glow"></div>
                </div>
              </div>

              <div class="form-field">
                <label>Registry Status</label>
                <div class="input-glass">
                  <span class="field-symbol">⚖️</span>
                  <select formControlName="status">
                    <option value="ACTIVE">Active Deployment</option>
                    <option value="INACTIVE">Suspended Ops</option>
                    <option value="PENDING">Vetting Process</option>
                    <option value="APPROVED">Approved</option>
                  </select>
                  <div class="input-glow"></div>
                </div>
              </div>
              <ng-container *ngIf="!isEditMode">
                <div class="form-field full vendor-login-section">
                  <div class="vendor-login-header">
                    <span class="section-badge">Vendor Login (Optional)</span>
                    <span class="hint">Creates user account with VENDOR role and ACTIVE status</span>
                  </div>
                </div>
                <div class="form-field">
                  <label>Vendor Username</label>
                  <div class="input-glass">
                    <span class="field-symbol">👤</span>
                    <input type="text" formControlName="username" placeholder="vendor_login">
                    <div class="input-glow"></div>
                  </div>
                </div>
                <div class="form-field">
                  <label>Vendor Password</label>
                  <div class="input-glass">
                    <span class="field-symbol">🔐</span>
                    <input type="password" formControlName="password" placeholder="••••••••">
                    <div class="input-glow"></div>
                  </div>
                  <span class="hint-text" *ngIf="f['username'].value && !f['password'].value">Required when username is provided</span>
                </div>
              </ng-container>
            </div>

            <div class="form-control-block">
              <button type="button" class="btn-cancel" routerLink="/vendors">Cancel Operation</button>
              <button type="submit" class="btn-execute" [disabled]="loading">
                <span class="btn-label" *ngIf="!loading">{{ isEditMode ? 'Commit Changes' : 'Complete Onboarding' }}</span>
                <div class="btn-loader" *ngIf="loading"></div>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .vendor-form-page { padding: 80px 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; display: flex; align-items: flex-start; justify-content: center; }
    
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
    textarea { min-height: 120px; padding-left: 24px; padding-top: 56px; resize: vertical; }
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

    .vendor-login-section { grid-column: span 2; margin-top: 8px; }
    .vendor-login-header { display: flex; flex-direction: column; gap: 4px; }
    .section-badge { font-size: 11px; font-weight: 950; color: #3b82f6; text-transform: uppercase; letter-spacing: 1.5px; }
    .hint { font-size: 12px; color: #64748b; font-weight: 600; }
    .hint-text { font-size: 11px; color: #f59e0b; margin-top: 4px; display: block; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
  `]
})
export class VendorFormComponent implements OnInit {
  vendorForm: FormGroup;
  loading = false;
  submitted = false;
  isEditMode = false;
  id: string | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private vendorService: VendorService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.vendorForm = this.formBuilder.group({
      companyName: ['', Validators.required],
      contactPerson: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      address: [''],
      status: ['APPROVED'],
      username: [''],
      password: ['']
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.isEditMode = true;
      this.vendorService.getById(this.id).subscribe(vendor => {
        this.vendorForm.patchValue(vendor);
      });
    }
  }

  get f() { return this.vendorForm.controls; }

  onSubmit() {
    this.submitted = true;
    const username = this.vendorForm.get('username')?.value;
    const password = this.vendorForm.get('password')?.value;
    if (username && !password) {
      this.vendorForm.get('password')?.setErrors({ required: true });
      return;
    }
    if (this.vendorForm.invalid) return;

    this.loading = true;
    const payload = { ...this.vendorForm.value };
    if (!username) {
      delete payload.username;
      delete payload.password;
    }
    if (this.isEditMode && this.id) {
      this.vendorService.update(this.id, this.vendorForm.value).subscribe({
        next: () => this.router.navigate(['/vendors']),
        error: () => this.loading = false
      });
    } else {
      this.vendorService.create(payload).subscribe({
        next: () => this.router.navigate(['/vendors']),
        error: () => this.loading = false
      });
    }
  }
}
