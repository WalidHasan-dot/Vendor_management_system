import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../core/config/api.config';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="audit-page scrollable-content">
      <div class="header-section animate-fade-in">
        <div class="title-intelligence">
          <div class="intel-orb">
            <div class="orb-ring"></div>
            <span class="icon">🔍</span>
          </div>
          <div class="intel-text">
            <h1>System Audit Trail</h1>
            <p>Real-time oversight of critical operations and security event vectors</p>
          </div>
        </div>
        <div class="search-engine animate-slide-up">
          <div class="search-pill glass">
            <span class="symbol">📡</span>
            <input type="text" placeholder="Scan by event signature, operative or technical hash..." (input)="filterLogs($event)">
          </div>
        </div>
      </div>

      <div class="content-viewport animate-fade-in">
        <div class="premium-card glass">
          <div class="viewport-table">
            <table class="intelligence-table" *ngIf="filteredLogs.length > 0; else emptyState">
              <thead>
                <tr>
                  <th>Timeline Hash</th>
                  <th>Operative Entity</th>
                  <th>Event Protocol</th>
                  <th>Technical Synthesis</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let log of filteredLogs" class="sequence-row">
                  <td class="time-cell">
                    <div class="temporal-meta">
                      <span class="date">{{ log.timestamp | date:'MMM d, yyyy' }}</span>
                      <span class="hour">{{ log.timestamp | date:'HH:mm:ss' }}</span>
                    </div>
                  </td>
                  <td class="identity-cell">
                    <div class="avatar-orb">{{ (log.user?.username || 'S')[0].toUpperCase() }}</div>
                    <div class="id-meta">
                      <span class="user-name">{{ log.user?.username || 'SYSTEM' }}</span>
                      <span class="user-id-code">#{{ log.user?.id?.substring(0,8) || 'AUTO' }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="action-token" [ngClass]="getActionType(log.action)">
                      {{ log.action }}
                    </span>
                  </td>
                  <td class="details-cell">
                    <div class="technical-details" [title]="log.details">
                      {{ log.details }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <div class="void-placeholder">
                <span class="void-icon">📡</span>
                <h3>Inactive Archive</h3>
                <p>The system record is currently synchronized. No anomalous events detected.</p>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .audit-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; flex-wrap: wrap; gap: 32px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #94a3b8; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.2; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(255, 255, 255, 0.05); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }

    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }

    .search-pill { display: flex; align-items: center; gap: 16px; padding: 14px 28px; background: rgba(30, 41, 59, 0.4); border-radius: 24px; border: 1px solid rgba(255, 255, 255, 0.05); min-width: 450px; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .search-pill:focus-within { background: rgba(30, 41, 59, 0.6); border-color: rgba(59, 130, 246, 0.3); transform: scale(1.02); }
    .search-pill .symbol { font-size: 20px; opacity: 0.6; }
    .search-pill input { border: none; background: transparent; color: white; width: 100%; outline: none; font-size: 15px; font-weight: 600; }
    .search-pill input::placeholder { color: #475569; }

    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    
    .intelligence-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
    .intelligence-table th { padding: 24px 20px; color: #475569; font-size: 11px; font-weight: 950; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .intelligence-table td { padding: 24px 20px; color: #94a3b8; font-size: 15px; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.02); vertical-align: middle; }
    
    .sequence-row { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    .sequence-row:hover { background: rgba(255, 255, 255, 0.02); }

    .temporal-meta { display: flex; flex-direction: column; gap: 2px; }
    .temporal-meta .date { font-weight: 800; color: #cbd5e1; font-size: 14px; }
    .temporal-meta .hour { font-size: 11px; font-weight: 700; color: #64748b; font-family: 'JetBrains Mono', monospace; }

    .identity-cell { display: flex; align-items: center; gap: 18px; }
    .avatar-orb { width: 44px; height: 44px; border-radius: 14px; background: linear-gradient(135deg, #1e293b, #0f172a); color: #3b82f6; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 18px; border: 1px solid rgba(59, 130, 246, 0.2); }
    .id-meta { display: flex; flex-direction: column; }
    .user-name { font-weight: 900; color: #f8fafc; font-size: 15px; }
    .user-id-code { font-size: 11px; color: #64748b; font-family: 'JetBrains Mono', monospace; font-weight: 700; }

    .action-token { padding: 6px 14px; border-radius: 10px; font-size: 10px; font-weight: 950; text-transform: uppercase; letter-spacing: 1px; border: 1px solid transparent; display: inline-block; }
    .action-token.create { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.2); }
    .action-token.update { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-color: rgba(59, 130, 246, 0.2); }
    .action-token.delete { background: rgba(239, 68, 68, 0.1); color: #f87171; border-color: rgba(239, 68, 68, 0.2); }
    .action-token.login { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }
    .action-token.other { background: rgba(100, 116, 139, 0.1); color: #94a3b8; border-color: rgba(100, 116, 139, 0.2); }


    .technical-details { font-size: 13px; color: #64748b; max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: 'JetBrains Mono', monospace; background: rgba(0,0,0,0.1); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.03); }

    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { margin: 0; color: #f8fafc; font-size: 24px; font-weight: 900; letter-spacing: -1px; }
    .void-placeholder p { margin: 12px 0 0; color: #64748b; font-weight: 500; font-size: 16px; }

    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; filter: blur(10px); } to { opacity: 1; filter: blur(0); } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class AuditLogListComponent implements OnInit {
  logs: any[] = [];
  filteredLogs: any[] = [];
  private apiUrl = `${API_BASE_URL}/audit-logs`;

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.http.get<any[]>(this.apiUrl).subscribe(data => {
      this.logs = data;
      this.filteredLogs = data;
    });
  }

  filterLogs(event: any) {
    const query = event.target.value.toLowerCase();
    this.filteredLogs = this.logs.filter(log =>
      log.action?.toLowerCase().includes(query) ||
      log.user?.username?.toLowerCase().includes(query) ||
      log.details?.toLowerCase().includes(query)
    );
  }

  getActionType(action: string): string {
    const act = action?.toLowerCase() || '';
    if (act.includes('create') || act.includes('add')) return 'create';
    if (act.includes('update') || act.includes('edit')) return 'update';
    if (act.includes('delete') || act.includes('remove')) return 'delete';
    if (act.includes('login') || act.includes('auth')) return 'login';
    return 'other';
  }
}
