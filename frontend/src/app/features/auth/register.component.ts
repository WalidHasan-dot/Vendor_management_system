import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page scrollable-content">
      <div class="ambient-nebula">
        <div class="nebula nebula-1"></div>
        <div class="nebula nebula-2"></div>
        <div class="nebula nebula-3"></div>
      </div>
      
      <div class="auth-container animate-fade-in">
        <div class="auth-card glass">
          <div class="auth-header">
            <div class="brand-hub">
              <div class="brand-orb success-theme">
                <div class="orb-ring"></div>
                <span class="symbol">V</span>
              </div>
              <div class="brand-text">
                <span class="name">Ventas</span>
                <span class="protocol">Protocol v2.1</span>
              </div>
            </div>
            <h1>Identity Creation</h1>
            <p>Initialize your credentials for the Enterprise Network</p>
          </div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="intelligence-form">
            <div class="form-grid">
              <div class="form-field">
                <label>Operative Handle</label>
                <div class="input-glass">
                  <span class="field-symbol">👤</span>
                  <input type="text" formControlName="username" placeholder="johndoe_admin" [ngClass]="{ 'error': submitted && f['username'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['username'].errors">Identifier required</span>
              </div>

              <div class="form-field">
                <label>Corporate Email</label>
                <div class="input-glass">
                  <span class="field-symbol">✉️</span>
                  <input type="email" formControlName="email" placeholder="john@enterprise.com" [ngClass]="{ 'error': submitted && f['email'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['email'].errors">Valid email required</span>
              </div>

              <div class="form-field">
                <label>Access Key</label>
                <div class="input-glass">
                  <span class="field-symbol">🔒</span>
                  <input type="password" formControlName="password" placeholder="••••••••" [ngClass]="{ 'error': submitted && f['password'].errors }">
                  <div class="input-glow"></div>
                </div>
                <span class="error-signal" *ngIf="submitted && f['password'].errors">Min 6 characters</span>
              </div>

              <div class="form-field">
                <label>Service Designation</label>
                <div class="input-glass">
                  <span class="field-symbol">🛡️</span>
                  <select formControlName="role">
                    <option value="ADMIN">Administrator</option>
                    <option value="FINANCE">Finance</option>
                    <option value="USER">Operational User</option>
                  </select>
                  <div class="input-glow"></div>
                </div>
              </div>
            </div>

            <div *ngIf="error" class="alert-banner error animate-shake">
              <span class="alert-icon">⚠️</span>
              <span class="alert-text">{{error}}</span>
            </div>
            <div *ngIf="success" class="alert-banner success animate-fade-in">
              <span class="alert-icon">✅</span>
              <span class="alert-text">{{success}}</span>
            </div>

            <button type="submit" [disabled]="loading" class="btn-execute success-theme">
              <span class="btn-label" *ngIf="!loading">Initialize Credentials</span>
              <div class="btn-loader" *ngIf="loading"></div>
            </button>
          </form>

          <div class="auth-footer">
            <div class="footer-links">
              <p>Already Registered? <a routerLink="/auth/login" class="link-intelligence">Access Gateway</a></p>
              <div class="divider-hub">
                <div class="line"></div>
                <span class="tag">SECURE CHANNEL</span>
                <div class="line"></div>
              </div>
              <p class="vendor-path">Strategic Partner? <a routerLink="/auth/vendor-register" class="link-special">Integrated Hub Registry</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #020617; overflow: hidden; position: relative; font-family: 'Outfit', sans-serif; padding: 48px 24px; }
    
    /* Background Nebula */
    .ambient-nebula { position: absolute; inset: 0; z-index: 0; }
    .nebula { position: absolute; border-radius: 50%; filter: blur(140px); opacity: 0.15; }
    .nebula-1 { width: 800px; height: 800px; background: radial-gradient(circle, #10b981 0%, transparent 70%); top: -20%; right: -10%; animation: breathe 15s infinite alternate; }
    .nebula-2 { width: 700px; height: 700px; background: radial-gradient(circle, #059669 0%, transparent 70%); bottom: -10%; left: -10%; animation: breathe 18s infinite alternate-reverse; }
    .nebula-3 { width: 600px; height: 600px; background: radial-gradient(circle, #34d399 0%, transparent 70%); top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.1; }

    @keyframes breathe { from { transform: scale(1) translate(0, 0); opacity: 0.1; } to { transform: scale(1.1) translate(5%, 5%); opacity: 0.2; } }

    .auth-container { width: 100%; max-width: 720px; position: relative; z-index: 1; }
    
    .auth-card { background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(48px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 56px; box-shadow: 0 40px 120px -30px rgba(0,0,0,0.6); }

    .auth-header { text-align: center; margin-bottom: 48px; }
    
    .brand-hub { display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 32px; }
    .brand-orb { position: relative; width: 56px; height: 56px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px dashed #10b981; border-radius: 16px; animation: spin 20s linear infinite; opacity: 0.4; }
    .brand-orb .symbol { position: relative; width: 56px; height: 56px; background: linear-gradient(135deg, #064e3b, #022c22); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 950; color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); text-shadow: 0 0 20px rgba(16, 185, 129, 0.5); }
    
    .brand-text { display: flex; flex-direction: column; align-items: flex-start; }
    .brand-text .name { font-size: 28px; font-weight: 950; color: white; letter-spacing: -1.5px; line-height: 1; text-transform: uppercase; }
    .brand-text .protocol { font-size: 11px; font-weight: 800; color: #475569; letter-spacing: 2px; text-transform: uppercase; margin-top: 4px; }

    .auth-header h1 { margin: 0; font-size: 36px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1.1; }
    .auth-header p { margin: 12px 0 0; color: #64748b; font-size: 16px; font-weight: 500; line-height: 1.5; }

    .intelligence-form { display: flex; flex-direction: column; gap: 32px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    @media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }

    label { font-size: 11px; font-weight: 950; color: #475569; margin-bottom: 12px; margin-left: 4px; display: block; text-transform: uppercase; letter-spacing: 1.5px; }

    .input-glass { position: relative; display: flex; align-items: center; }
    .field-symbol { position: absolute; left: 24px; color: #64748b; font-size: 18px; pointer-events: none; z-index: 1; }
    
    input, select {
      width: 100%;
      padding: 18px 24px 18px 56px;
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      font-family: inherit;
      font-size: 16px;
      color: white;
      outline: none;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    select { appearance: none; cursor: pointer; }
    
    input:focus, select:focus {
      background: rgba(15, 23, 42, 0.6);
      border-color: rgba(16, 185, 129, 0.4);
      transform: translateY(-2px);
      box-shadow: 0 10px 20px -10px rgba(16, 185, 129, 0.3);
    }

    input.error { border-color: rgba(239, 68, 68, 0.4); }
    .error-signal { color: #f87171; font-size: 11px; font-weight: 800; margin-top: 8px; margin-left: 8px; display: block; }

    .alert-banner { display: flex; align-items: center; gap: 16px; padding: 16px 24px; border-radius: 20px; border: 1px solid; margin-top: 8px; }
    .alert-banner.error { background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); }
    .alert-banner.error .alert-text { color: #f87171; }
    .alert-banner.success { background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.2); }
    .alert-banner.success .alert-text { color: #34d399; }
    .alert-icon { font-size: 20px; }
    .alert-text { font-size: 14px; font-weight: 600; }

    .btn-execute { padding: 20px; color: white; border: none; border-radius: 20px; font-weight: 950; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); font-size: 15px; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; margin-top: 16px; }
    .btn-execute.success-theme { background: #10b981; box-shadow: 0 20px 40px -10px rgba(16, 185, 129, 0.4); }
    .btn-execute:hover:not(:disabled) { transform: translateY(-5px); }
    .btn-execute.success-theme:hover:not(:disabled) { background: #059669; box-shadow: 0 25px 50px -10px rgba(16, 185, 129, 0.6); }
    .btn-execute:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-loader { width: 22px; height: 22px; border: 3px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }

    .auth-footer { margin-top: 48px; text-align: center; }
    .footer-links p { margin: 16px 0; color: #475569; font-size: 15px; font-weight: 600; }
    .link-intelligence { color: #3b82f6; font-weight: 800; text-decoration: none; margin-left: 4px; transition: all 0.3s; }
    .link-intelligence:hover { color: #60a5fa; text-decoration: underline; }
    
    .divider-hub { display: flex; align-items: center; gap: 16px; margin: 32px 0; opacity: 0.3; }
    .divider-hub .line { flex: 1; height: 1px; background: rgba(255,255,255,0.1); }
    .divider-hub .tag { font-size: 10px; font-weight: 950; color: #475569; letter-spacing: 2px; }

    .link-special { display: inline-block; padding: 12px 24px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; color: #cbd5e1; font-weight: 800; text-decoration: none; transition: all 0.3s; font-size: 14px; margin-top: 12px; }
    .link-special:hover { background: rgba(255, 255, 255, 0.06); color: white; transform: scale(1.05); }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1.2s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-shake { animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(40px); filter: blur(20px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
    @keyframes shake { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  success = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.registerForm = this.formBuilder.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['USER', Validators.required]
    });
  }

  get f() { return this.registerForm.controls; }

  onSubmit() {
    this.submitted = true;
    if (this.registerForm.invalid) return;

    this.loading = true;
    const registrationData = {
      ...this.registerForm.value,
      role: [this.registerForm.value.role],
      userRole: this.registerForm.value.role
    };

    this.authService.register(registrationData)
      .subscribe({
        next: () => {
          this.success = this.registerForm.value.role === 'USER'
            ? 'Registration successful! Your account is waiting for admin approval.'
            : 'Registration successful! You can now login.';
          setTimeout(() => this.router.navigate(['/auth/login']), 2000);
        },
        error: err => {
          this.error = err.error.message || 'Error occurred during registration';
          this.loading = false;
        }
      });
  }
}
