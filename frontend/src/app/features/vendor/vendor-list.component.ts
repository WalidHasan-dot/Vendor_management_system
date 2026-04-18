import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VendorService } from '../../core/services/vendor.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map, startWith } from 'rxjs/operators';
import { combineLatest, Observable } from 'rxjs';

@Component({
  selector: 'app-vendor-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="vendor-page">
      <div class="ambient-nebula">
        <div class="nebula nebula-1"></div>
        <div class="nebula nebula-2"></div>
      </div>

      <div class="content-viewport">
        <div class="header-section animate-fade-in">
          <div class="title-intelligence">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">🏢</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Global Registry</div>
              <h1>Partner Ecosystem</h1>
              <p>Strategic directory of global logistical entities and supply partners</p>
            </div>
          </div>
          <button class="btn-execute animate-slide-up" routerLink="/vendors/add">
            <span class="plus">＋</span> Initiate Onboarding
          </button>
        </div>

        <div class="search-engine glass animate-slide-up">
          <div class="search-pill">
            <span class="pill-icon">🔍</span>
            <input type="text" [formControl]="searchControl" placeholder="Scan by corporation, representative handle, or digital signature...">
            <div class="pill-glow"></div>
          </div>
        </div>

        <div class="data-stream" *ngIf="filteredVendors$ | async as vendors; else loading">
          <div class="premium-card glass animate-slide-up" *ngIf="vendors.length > 0; else emptyState">
            <div class="viewport-table">
              <table class="intelligence-table">
                <thead>
                  <tr>
                    <th>Corporate Entity</th>
                    <th>Lead Representative</th>
                    <th>Performance Matrix</th>
                    <th>Rating</th>
                    <th>Current Status</th>
                    <th class="ops-head">Operations</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let vendor of vendors" class="sequence-row">
                    <td class="identity-cell">
                      <div class="entity-orb glass">
                        <span class="letter">{{ vendor.companyName[0].toUpperCase() }}</span>
                      </div>
                      <div class="id-meta">
                        <span class="handle">{{ vendor.companyName }}</span>
                        <span class="comms-hash">{{ vendor.email }}</span>
                      </div>
                    </td>
                    <td class="operative-cell">
                      <div class="op-badge">
                        <span class="op-name">{{ vendor.contactPerson }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="perf-stats">
                        <span class="stat">📦 {{ vendor.totalOrders }} Orders</span>
                        <span class="stat">💰 {{ vendor.totalPayments | currency }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="rating-orb">
                        <span class="stars">{{ getStarDisplay(vendor.averageRating) }}</span>
                        <div class="rating-count" *ngIf="vendor.totalRatings > 0">
                          {{ vendor.averageRating | number:'1.1-1' }}/5 ({{ vendor.totalRatings }} {{ vendor.totalRatings === 1 ? 'review' : 'reviews' }})
                        </div>
                        <div class="no-rating" *ngIf="!vendor.totalRatings || vendor.totalRatings === 0">
                          No ratings yet
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="status-token" [ngClass]="vendor.status?.toLowerCase()">
                        {{ vendor.status }}
                      </span>
                    </td>
                    <td class="operations-cell">
                      <button class="btn-op view" [routerLink]="['/vendors/edit', vendor.id]" title="Modify Profile">
                        <span class="symbol">📝</span>
                      </button>
                      <button class="btn-op products" [routerLink]="['/products/vendor', vendor.id]" title="View Catalog">
                         <span class="symbol">🛍️</span>
                      </button>
                      <button class="btn-op delete" (click)="deleteVendor(vendor.id)" title="Decommission Partner">
                        <span class="symbol">🗑</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <ng-template #emptyState>
            <div class="void-placeholder glass animate-slide-up">
              <div class="void-orb">📋</div>
              <div class="void-text">
                <h3>Zero Records Synthesized</h3>
                <p>No vendor signatures currently match your search parameters. Expand scan criteria.</p>
              </div>
            </div>
          </ng-template>
        </div>
      </div>

      <ng-template #loading>
        <div class="sync-state">
          <div class="protocol-loader"></div>
          <p>Synchronizing partner metadata...</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .vendor-page { padding: 0;
     padding-bottom: 96px;
      background: transparent;
       font-family: 'Outfit', sans-serif;
        position: relative; }
    
    .content-viewport { max-width: 100% !important; padding: 0 !important; }

    .ambient-nebula { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
    .nebula { position: absolute; border-radius: 50%; filter: blur(140px); opacity: 0.1; }
    .nebula-1 { width: 600px; height: 600px; background: radial-gradient(circle, #3b82f6 0%, transparent 70%); top: -10%; right: -10%; animation: breathe 15s infinite alternate; }
    .nebula-2 { width: 500px; height: 500px; background: radial-gradient(circle, #06b6d4 0%, transparent 70%); bottom: -10%; left: -10%; animation: breathe 18s infinite alternate-reverse; }

    .header-section { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 56px; gap: 32px; }
    .title-intelligence { display: flex; align-items: center; gap: 32px; }
    .intel-orb { position: relative; width: 68px; height: 68px; }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .btn-onboard { background: #3b82f6; color: white; padding: 16px 32px; border-radius: 20px; border: none; font-weight: 900; font-size: 15px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.5); }
    .btn-onboard:hover { transform: translateY(-5px) scale(1.02); background: #2563eb; box-shadow: 0 30px 60px -15px rgba(37, 99, 235, 0.6); }

    .search-engine { margin-bottom: 48px; border-radius: 24px; padding: 2px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); }
    .search-pill { display: flex; align-items: center; gap: 20px; padding: 18px 32px; border-radius: 22px; position: relative; overflow: hidden; background: rgba(15, 23, 42, 0.4); }
    .search-pill input { background: transparent; border: none; font-size: 16px; font-weight: 600; color: #f8fafc; width: 100%; outline: none; }
    .search-pill input::placeholder { color: #475569; }
    .pill-icon { font-size: 20px; filter: grayscale(1); opacity: 0.5; }
    .pill-glow { position: absolute; bottom: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #3b82f6, transparent); opacity: 0.3; }
    .viewport-table { width: 100%; overflow-x: auto; overflow-y: visible; box-sizing: border-box; }
    .premium-card { background: rgba(30, 41, 59, 0.3);
     backdrop-filter: blur(32px);
      border-radius: 40px;
       border: 1px solid rgba(255, 255, 255, 0.05);
        padding: 48px;
        padding-bottom: 32px;
         box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); width: 100%; box-sizing: border-box; }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(255, 255, 255, 0.02); }

    .identity-cell { display: flex; align-items: center; gap: 18px; }
    .entity-orb { width: 44px; height: 44px; background: linear-gradient(135deg, #1e293b, #0f172a); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 900; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }
    .handle { font-weight: 900; color: #f8fafc; font-size: 16px; }

    .op-badge { display: inline-flex; align-items: center; padding: 6px 14px; border-radius: 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); }
    .op-name { font-weight: 800; color: #cbd5e1; font-size: 14px; }

    .comms-hash { font-family: 'JetBrains Mono', monospace; color: #64748b; font-size: 13px; font-weight: 700; }

    .status-token { padding: 8px 18px; border-radius: 14px; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 1px; border: 1px solid transparent; }
    .status-token.active { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.2); }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }

    .operations-cell { display: flex; gap: 12px; }
    .btn-op { width: 40px; height: 40px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); background: rgba(255,255,255,0.02); color: #94a3b8; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; justify-content: center; font-size: 18px; }
    .btn-op:hover { background: rgba(255,255,255,0.08); transform: translateY(-3px); }
    .btn-op.edit:hover { color: #3b82f6; border-color: rgba(59, 130, 246, 0.3); }
    .btn-op.delete:hover { color: #ef4444; border-color: rgba(239, 68, 68, 0.3); }
    .btn-op.products:hover { color: #10b981; border-color: rgba(16, 185, 129, 0.3); }

    .perf-stats { display: flex; flex-direction: column; gap: 4px; }
    .perf-stats .stat { font-size: 12px; font-weight: 800; color: #cbd5e1; white-space: nowrap; }
    .rating-orb { display: flex; flex-direction: column; gap: 6px; }
    .rating-orb .stars { font-size: 18px; font-weight: 900; color: #fbbf24; letter-spacing: 2px; }
    .rating-count { font-size: 11px; font-weight: 700; color: #94a3b8; }
    .no-rating { font-size: 11px; font-weight: 600; color: #475569; font-style: italic; }
    .id-meta { display: flex; flex-direction: column; }

    .void-placeholder { padding: 80px 0; text-align: center; border-radius: 40px; }
    .void-orb { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { margin: 0; color: #f8fafc; font-size: 24px; font-weight: 900; letter-spacing: -1px; }
    .void-placeholder p { margin: 12px 0 0; color: #64748b; font-weight: 500; font-size: 16px; }

    .sync-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px; gap: 24px; }
    .sync-ring { width: 48px; height: 48px; border: 3px solid rgba(59, 130, 246, 0.1); border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; }
    .sync-state p { font-size: 13px; font-weight: 900; color: #475569; text-transform: uppercase; letter-spacing: 2px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class VendorListComponent implements OnInit {
  searchControl = new FormControl('');
  filteredVendors$: Observable<any[]>;

  constructor(private vendorService: VendorService) {
    this.filteredVendors$ = combineLatest([
      this.vendorService.vendors$,
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged()
      )
    ]).pipe(
      map(([vendors, searchTerm]) => {
        if (!searchTerm) return vendors;
        const normalizedSearch = searchTerm.toLowerCase();
        return vendors.filter(v =>
          v.companyName.toLowerCase().includes(normalizedSearch) ||
          v.contactPerson.toLowerCase().includes(normalizedSearch) ||
          v.email.toLowerCase().includes(normalizedSearch)
        );
      })
    );
  }

  ngOnInit() {
    this.vendorService.fetchVendors();
  }

  deleteVendor(id: string) {
    if (confirm('Are you sure you want to delete this vendor?')) {
      this.vendorService.delete(id).subscribe({
        next: () => alert('Vendor deleted successfully'),
        error: () => alert('Failed to delete vendor. It may be in use.')
      });
    }
  }

  getStarDisplay(rating: number): string {
    if (!rating || rating === 0) return '☆☆☆☆☆';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    for (let i = 0; i < fullStars; i++) {
      stars += '★';
    }
    if (hasHalfStar) {
      stars += '½';
    }
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
      stars += '☆';
    }
    return stars;
  }
}
