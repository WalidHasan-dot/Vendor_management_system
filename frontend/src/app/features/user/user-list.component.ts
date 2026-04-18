import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="user-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">👤</span>
          </div>
          <div class="intel-text">
            <h1>Identity Registry</h1>
            <p>Govern system identities, clearace levels, and security signatures across the enterprise</p>
          </div>
        </div>
      </div>

      <div class="content-viewport animate-fade-in">
        <div class="premium-card glass">
          <div class="viewport-table" *ngIf="users$ | async as users; else loading">
            <table class="intelligence-table" *ngIf="users.length > 0; else emptyState">
              <thead>
                <tr>
                  <th>Identity Handle</th>
                  <th>Access Protocol</th>
                  <th>Clearance Levels</th>
                  <th>Role Classification</th>
                  <th class="ops-head">Directives</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let user of users; trackBy: trackByUser" class="sequence-row">
                  <td class="identity-cell">
                    <div class="entity-orb">{{ user.username[0].toUpperCase() }}</div>
                    <div class="id-meta">
                      <span class="handle">{{ user.username }}</span>
                      <span class="comms-hash">{{ user.email }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="status-token" [ngClass]="user.status?.toLowerCase()">
                      {{ user.status }}
                    </span>
                  </td>
                  <td>
                    <div class="clearance-matrix">
                      <span *ngFor="let role of user.roles" class="clearance-chip">
                        {{ formatRole(role) }}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span class="sector-tag" [ngClass]="user.userRole?.toLowerCase()">
                      {{ user.userRole }}
                    </span>
                  </td>
                  <td class="operations-cell">
                    <div class="directive-ops">
                      <button *ngIf="user.status === 'PENDING'" (click)="approveUser(user.id)" class="btn-op approve" title="Authorize Clearance">
                        ✓
                      </button>
                      <button *ngIf="user.status === 'PENDING'" (click)="rejectUser(user.id)" class="btn-op reject" title="Revoke Request">
                        ✕
                      </button>
                      <button (click)="deleteUser(user.id)" class="btn-op delete" title="Purge Identity">
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <div class="void-placeholder">
                <span class="void-icon">🛡️</span>
                <h3>Inactive Directory</h3>
                <p>No identities are currently registered within this secure segment.</p>
              </div>
            </ng-template>
          </div>
        </div>
      </div>

      <ng-template #loading>
        <div class="sync-state">
          <div class="sync-ring"></div>
          <p>Decrypting directory layers...</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .user-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(255, 255, 255, 0.02); }

    .identity-cell { display: flex; align-items: center; gap: 18px; }
    .entity-orb { width: 44px; height: 44px; background: linear-gradient(135deg, #1e293b, #0f172a); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 900; color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }
    
    .id-meta { display: flex; flex-direction: column; }
    .handle { font-weight: 900; color: #f8fafc; font-size: 16px; }
    .comms-hash { font-family: 'JetBrains Mono', monospace; color: #64748b; font-size: 11px; font-weight: 700; }

    .status-token { padding: 8px 18px; border-radius: 14px; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 1px; border: 1px solid transparent; }
    .status-token.active { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.2); }
    .status-token.approved { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-color: rgba(59, 130, 246, 0.2); }
    .status-token.pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }
    .status-token.rejected, .status-token.denied { background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: rgba(239, 68, 68, 0.2); }

    .clearance-matrix { display: flex; flex-wrap: wrap; gap: 8px; }
    .clearance-chip { padding: 4px 12px; background: rgba(59, 130, 246, 0.05); color: #3b82f6; border-radius: 8px; font-size: 10px; font-weight: 950; border: 1px solid rgba(59, 130, 246, 0.1); text-transform: uppercase; letter-spacing: 0.5px; }

    .sector-tag { padding: 4px 10px; background: rgba(255,255,255,0.03); color: #475569; border-radius: 8px; font-size: 10px; font-weight: 900; border: 1px solid rgba(255,255,255,0.05); text-transform: uppercase; }

    .directive-ops { display: flex; gap: 12px; }
    .btn-op { width: 38px; height: 38px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); background: rgba(255,255,255,0.02); color: #94a3b8; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; justify-content: center; font-size: 18px; }
    .btn-op:hover { background: rgba(255,255,255,0.08); transform: translateY(-3px); }
    .btn-op.approve:hover { color: #10b981; border-color: rgba(16, 185, 129, 0.3); }
    .btn-op.reject:hover { color: #f59e0b; border-color: rgba(245, 158, 11, 0.3); }
    .btn-op.delete:hover { color: #ef4444; border-color: rgba(239, 68, 68, 0.3); }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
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
export class UserListComponent implements OnInit {
  users$: Observable<any[]>;

  constructor(private userService: UserService) {
    this.users$ = this.userService.users$;
  }

  ngOnInit() {
    this.userService.fetchUsers();
  }

  formatRole(role: string): string {
    return role.replace('ROLE_', '');
  }

  trackByUser(index: number, user: any): string {
    return user.id;
  }

  approveUser(id: string) {
    this.userService.approveUser(id).subscribe();
  }

  rejectUser(id: string) {
    this.userService.rejectUser(id).subscribe();
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(id).subscribe();
    }
  }
}
