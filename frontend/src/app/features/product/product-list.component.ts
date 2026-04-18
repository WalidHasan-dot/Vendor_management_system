import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { Observable } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="product-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">🔍</span>
          </div>
          <div class="intel-text">
            <h1>Asset Repository</h1>
            <p>Global inventory oversight and strategic asset management directory</p>
          </div>
        </div>
        <button *ngIf="!isVendorView"
        class="btn-execute animate-slide-up"
        routerLink="/products/add">
          <span class="plus">＋</span> Catalog Asset
        </button>
      </div>

      <div class="product-grid animate-fade-in" *ngIf="products$ | async as products; else loadingOrEmpty">
        <ng-container *ngIf="products.length > 0; else emptyState">
          <div class="asset-card glass animate-slide-up" *ngFor="let product of products; let i = index; trackBy: trackByProduct" [style.animation-delay]="i * 0.1 + 's'">
            <div class="asset-visual">
              <div class="vendor-tag">{{ product.vendorName || 'Independent' }}</div>
              <div class="asset-hash">#{{ product.id?.substring(0,6).toUpperCase() }}</div>
              <div class="visual-glow"></div>
            </div>
            
            <div class="asset-body">
              <h3 class="asset-title">{{ product.name }}</h3>
              <p class="asset-desc">{{ product.description }}</p>
              
              <div class="asset-valuation">
                <span class="label">Fiscal Value</span>
                <span class="value">{{ product.price | currency }}</span>
              </div>

              <div class="asset-actions" *ngIf="!isVendorView">
                <button class="btn-op edit" [routerLink]="['/products/edit', product.id]">
                  <span class="icon">📝</span>
                  <span>Modify</span>
                </button>
                <button class="btn-op delete" (click)="deleteProduct(product.id)">
                  <span class="icon">🗑️</span>
                  <span>Purge</span>
                </button>
              </div>
            </div>
          </div>
        </ng-container>
      </div>
      
      <ng-template #emptyState>
        <div class="void-placeholder glass animate-slide-up">
          <div class="void-orb">📦</div>
          <h3>Repository Vacant</h3>
          <p>No recorded assets found in the global directory. Begin cataloging to populate registry.</p>
        </div>
      </ng-template>

      <ng-template #loadingOrEmpty>
        <div class="loading-state" *ngIf="!(products$ | async)">
          <div class="loading-ring"></div>
          <p>Retrieving catalog data...</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .product-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .btn-execute { background: #3b82f6; color: white; padding: 16px 32px; border-radius: 20px; border: none; font-weight: 900; font-size: 15px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.5); }
    .btn-execute:hover { transform: translateY(-5px) scale(1.02); background: #2563eb; box-shadow: 0 30px 60px -15px rgba(37, 99, 235, 0.6); }

    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 32px; }
    
    .asset-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); overflow: hidden; transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1); display: flex; flex-direction: column; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    .asset-card:hover { transform: translateY(-12px) scale(1.02); background: rgba(30, 41, 59, 0.5); border-color: rgba(59, 130, 246, 0.15); box-shadow: 0 60px 100px -30px rgba(0,0,0,0.5); }

    .asset-visual { height: 160px; background: rgba(15, 23, 42, 0.4); position: relative; padding: 32px; overflow: hidden; }
    .vendor-tag { background: rgba(59, 130, 246, 0.1); color: #3b82f6; padding: 6px 14px; border-radius: 12px; font-size: 10px; font-weight: 950; text-transform: uppercase; letter-spacing: 1.5px; align-self: flex-start; border: 1px solid rgba(59, 130, 246, 0.2); }
    .asset-hash { font-family: 'JetBrains Mono', monospace; color: #475569; font-size: 12px; font-weight: 900; margin-top: 12px; }
    .visual-glow { position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%); pointer-events: none; }

    .asset-body { padding: 32px; display: flex; flex-direction: column; gap: 20px; }
    .asset-title { margin: 0; color: #f8fafc; font-size: 24px; font-weight: 900; letter-spacing: -1px; }
    .asset-desc { color: #64748b; font-size: 15px; line-height: 1.6; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 48px; }

    .asset-valuation { padding-top: 24px; border-top: 1px solid rgba(255, 255, 255, 0.05); display: flex; flex-direction: column; gap: 4px; }
    .asset-valuation .label { font-size: 10px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 2px; }
    .asset-valuation .value { font-size: 32px; font-weight: 950; color: #34d399; letter-spacing: -1.5px; }

    .asset-actions { display: flex; gap: 16px; margin-top: 8px; }
    .btn-op { flex: 1; padding: 14px; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 18px; font-weight: 900; cursor: pointer; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 10px; background: rgba(255, 255, 255, 0.02); color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
    .btn-op:hover { background: rgba(255, 255, 255, 0.05); transform: translateY(-3px); }
    .btn-op.edit:hover { color: #3b82f6; border-color: rgba(59, 130, 246, 0.3); }
    .btn-op.delete:hover { color: #ef4444; border-color: rgba(239, 68, 68, 0.3); }

    .void-placeholder { text-align: center; padding: 100px 48px; border-radius: 40px; margin-top: 48px; }
    .void-orb { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { font-size: 28px; font-weight: 950; color: #f8fafc; margin-bottom: 12px; letter-spacing: -1.5px; }
    .void-placeholder p { color: #64748b; font-size: 18px; max-width: 500px; margin: 0 auto; line-height: 1.6; }

    .loading-state { text-align: center; padding: 100px 0; }
    .loading-ring { width: 50px; height: 50px; border: 3px solid rgba(59, 130, 246, 0.1); border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class ProductListComponent implements OnInit {
  products$: Observable<any[]>;
  isVendorView = false;
  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.products$ = this.productService.products$;
  }

  ngOnInit() {
  const vendorIdFromRoute = this.route.snapshot.paramMap.get('vendorId');
  const currentUser = this.authService.currentUserValue;
  const isVendor = this.authService.hasRole('VENDOR');
  const isAdmin = this.authService.hasRole('ADMIN');

  if (vendorIdFromRoute) {
    // Admin viewing a specific vendor's catalog
    this.isVendorView = !(isAdmin || (isVendor && currentUser?.vendorId === vendorIdFromRoute));
    this.productService.getByVendor(vendorIdFromRoute).subscribe();

  } else if (isVendor && !isAdmin) {
    // ✅ Vendor viewing their own products — call getAll()
    // Backend already filters by vendor via SecurityUtils
    this.isVendorView = false;
    this.productService.getAll().subscribe(); // ← backend handles filtering
  } else {
    // Admin sees everything
    this.isVendorView = false;
    this.productService.getAll().subscribe();
  }
}

  trackByProduct(index: number, product: any): string {
    return product.id;
  }

  deleteProduct(id: string) {
    if (confirm('Operational Security: Confirm asset purging from repository?')) {
      this.productService.delete(id).subscribe(() => {
        this.cdr.markForCheck(); // Mark for check with OnPush
      });
    }
  }
}
