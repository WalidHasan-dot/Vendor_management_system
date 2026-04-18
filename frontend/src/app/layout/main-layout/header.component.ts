import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="navbar glass animate-slide-down">
      <div class="navbar-inner">
        <div class="search-engine">
          <div class="search-pill">
            <span class="search-icon">🔍</span>
            <input type="text" placeholder="Scan system registry protocol...">
            <div class="cmd-badge">
              <span class="cmd-symbol">⌘</span>
              <span class="cmd-key">K</span>
            </div>
          </div>
        </div>

        <div class="control-matrix">
          <div class="intelligence-ops">
            <button class="intel-btn" (click)="toggleNotifications()" [class.active]="showNotifications">
              <span class="symbol">🔔</span>
              <div *ngIf="unreadCount > 0" class="pulse-ring"></div>
              <span *ngIf="unreadCount > 0" class="intel-badge">{{ unreadCount }}</span>
            </button>
            
            <div *ngIf="showNotifications" class="intel-panel glass animate-panel-in">
              <div class="panel-header">
                <div class="panel-title">
                  <span class="dot"></span>
                  <h3>Signal Intelligence</h3>
                </div>
                <button *ngIf="unreadCount > 0" class="btn-purge" (click)="markAllAsRead()">Clear Frequencies</button>
              </div>
              <div class="panel-feed scrollable-content">
                <div *ngFor="let note of notifications" class="signal-item" [class.new]="!note.read">
                  <div class="signal-marker"></div>
                  <div class="signal-body">
                    <p class="content">{{ note.message }}</p>
                    <span class="timestamp">{{ note.createdAt | date:'shortTime' }} — Protocol Log</span>
                  </div>
                </div>
                <div *ngIf="notifications.length === 0" class="void-feed">
                  <span class="void-symbol">📡</span>
                  <p>All frequencies nominal. No active signals detected.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="matrix-divider"></div>

          <div class="operative-module" (click)="logout()" title="Terminate Session">
            <div class="module-text">
              <span class="id-handle">{{ authService.currentUserValue?.username }}</span>
              <span class="designation">{{ formatRoleDisplay(authService.currentUserValue?.userRole || authService.currentUserValue?.roles?.[0]) }}</span>
            </div>
            <div class="operative-orb">
              <div class="orb-ring"></div>
              <div class="orb-inner">
                <span class="initial">{{ authService.currentUserValue?.username?.[0]?.toUpperCase() }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar { height: 100px; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(48px); border-bottom: 1px solid rgba(255, 255, 255, 0.05); display: flex; align-items: center; padding: 0 48px; position: sticky; top: 0; z-index: 1000; font-family: 'Outfit', sans-serif; }
    .navbar-inner { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 48px; }

    .search-engine { flex: 0 1 480px; }
    .search-pill { display: flex; align-items: center; gap: 16px; padding: 14px 24px; background: rgba(15, 23, 42, 0.3); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; color: #64748b; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
    .search-pill:focus-within { background: rgba(15, 23, 42, 0.5); border-color: rgba(59, 130, 246, 0.4); transform: translateY(-2px); box-shadow: 0 10px 20px -10px rgba(59, 130, 246, 0.2); }
    .search-pill input { background: transparent; border: none; color: white; width: 100%; font-size: 15px; font-weight: 550; outline: none; }
    .search-pill input::placeholder { color: #475569; }
    
    .cmd-badge { display: flex; align-items: center; gap: 4px; padding: 6px 10px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; opacity: 0.6; }
    .cmd-symbol { font-size: 14px; font-weight: 500; }
    .cmd-key { font-size: 11px; font-weight: 900; }

    .control-matrix { display: flex; align-items: center; gap: 32px; }
    
    .intelligence-ops { position: relative; }
    .intel-btn { width: 52px; height: 52px; border-radius: 18px; border: 1px solid rgba(255,255,255,0.05); background: rgba(15, 23, 42, 0.3); cursor: pointer; display: flex; align-items: center; justify-content: center; position: relative; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
    .intel-btn:hover, .intel-btn.active { background: rgba(30, 41, 59, 0.6); border-color: rgba(59, 130, 246, 0.3); transform: translateY(-2px); }
    .intel-btn .symbol { font-size: 22px; filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.3)); }
    
    .pulse-ring { position: absolute; inset: -4px; border: 2px solid #3b82f6; border-radius: 20px; animation: pulse 2s infinite; opacity: 0; }
    @keyframes pulse { 0% { opacity: 0.6; transform: scale(0.9); } 100% { opacity: 0; transform: scale(1.3); } }

    .intel-badge { position: absolute; top: -8px; right: -8px; min-width: 22px; height: 22px; background: #3b82f6; color: white; font-size: 11px; font-weight: 950; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 3px solid #020617; box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3); }

    .intel-panel { position: absolute; top: calc(100% + 24px); right: -12px; width: 440px; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(64px); border-radius: 32px; box-shadow: 0 40px 100px -30px rgba(0,0,0,0.7); border: 1px solid rgba(255, 255, 255, 0.08); z-index: 2000; overflow: hidden; }
    
    .panel-header { padding: 32px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center; }
    .panel-title { display: flex; align-items: center; gap: 12px; }
    .panel-title .dot { width: 8px; height: 8px; background: #3b82f6; border-radius: 50%; box-shadow: 0 0 15px #3b82f6; }
    .panel-title h3 { margin: 0; font-size: 20px; font-weight: 950; color: #f8fafc; letter-spacing: -1px; }
    
    .btn-purge { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); color: #3b82f6; padding: 8px 16px; border-radius: 12px; font-size: 11px; font-weight: 900; cursor: pointer; text-transform: uppercase; letter-spacing: 1px; transition: all 0.3s; }
    .btn-purge:hover { background: #3b82f6; color: white; }

    .panel-feed { max-height: 520px; overflow-y: auto; padding: 12px; }
    .signal-item { display: flex; gap: 20px; padding: 24px; border-radius: 24px; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); cursor: pointer; position: relative; }
    .signal-item:hover { background: rgba(255, 255, 255, 0.03); }
    
    .signal-marker { width: 6px; height: 6px; border-radius: 50%; background: #475569; margin-top: 8px; flex-shrink: 0; }
    .signal-item.new .signal-marker { background: #3b82f6; box-shadow: 0 0 15px #3b82f6; }
    
    .signal-body { display: flex; flex-direction: column; gap: 8px; }
    .signal-body .content { margin: 0; font-size: 15px; font-weight: 550; color: #cbd5e1; line-height: 1.5; }
    .signal-body .timestamp { font-size: 11px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 1px; }

    .void-feed { padding: 80px 40px; text-align: center; }
    .void-symbol { font-size: 56px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-feed p { color: #475569; font-weight: 700; font-size: 16px; margin: 0; }

    .matrix-divider { width: 1px; height: 40px; background: rgba(255, 255, 255, 0.05); }

    .operative-module { display: flex; align-items: center; gap: 20px; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); padding: 8px; border-radius: 24px; }
    .operative-module:hover { background: rgba(255,255,255,0.03); transform: translateY(-2px); }
    
    .module-text { display: flex; flex-direction: column; align-items: flex-end; }
    .id-handle { font-size: 16px; font-weight: 950; color: #f8fafc; letter-spacing: -0.5px; }
    .designation { font-size: 11px; font-weight: 800; color: #3b82f6; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 2px; }

    .operative-orb { position: relative; width: 52px; height: 52px; }
    .orb-ring { position: absolute; inset: -4px; border: 2px solid rgba(59, 130, 246, 0.2); border-radius: 18px; transition: all 0.4s; }
    .operative-module:hover .orb-ring { border-color: #3b82f6; transform: rotate(45deg); border-style: dashed; }
    
    .orb-inner { position: relative; width: 52px; height: 52px; background: linear-gradient(135deg, #1e293b, #0f172a); border-radius: 16px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.05); box-shadow: 0 10px 20px -5px rgba(0,0,0,0.3); }
    .orb-inner .initial { font-size: 20px; font-weight: 950; color: #3b82f6; text-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }

    .animate-slide-down { animation: slideDown 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-panel-in { animation: panelIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) backwards; transform-origin: top right; }
    
    @keyframes slideDown { from { transform: translateY(-30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    @keyframes panelIn { from { transform: scale(0.95) translateY(10px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
  `]
})
export class HeaderComponent implements OnInit, OnDestroy {
  unreadCount = 0;
  notifications: any[] = [];
  showNotifications = false;
  private refreshSub?: Subscription;

  constructor(
    public authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) { }

  ngOnInit() {
    this.updateNotifications();
  
    this.refreshSub = interval(120000).subscribe(() => {
      if (!this.showNotifications) {
        this.notificationService.getUnreadCount().subscribe({
          next: (res: any) => this.unreadCount = res.data,
          error: () => {}
        });
      }
    });
  }

  ngOnDestroy() {
    this.refreshSub?.unsubscribe();
  }

  formatRoleDisplay(role: any): string {
    if (!role) return 'Operative';
    const roleStr = typeof role === 'string' ? role : (role.name || 'User');
    return roleStr.replace('ROLE_', '').toUpperCase();
  }

  updateNotifications() {
    this.notificationService.getUnreadCount().subscribe({
      next: (res: any) => this.unreadCount = res.data,
      error: () => {}
    });
  
    if (this.showNotifications) {
      this.notificationService.getMyNotifications().subscribe({
        next: (res: any) => this.notifications = res.data,
        error: () => {}
      });
    }
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  
    if (this.showNotifications) {
      this.notificationService.getMyNotifications().subscribe({
        next: (res: any) => this.notifications = res.data,
        error: () => {}
      });
    }
  }

  markAllAsRead() {
    this.notifications
      .filter(n => !n.read)
      .forEach(n => this.notificationService.markAsRead(n.id).subscribe());
  
    this.unreadCount = 0;
    this.notifications.forEach(n => n.read = true);
  }
  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
