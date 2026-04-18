import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-page scrollable-content">
      <div class="content-viewport">
        <div class="header-section animate-fade-in">
          <div class="title-intelligence">
            <div class="intel-orb">
              <div class="orb-ring"></div>
              <span class="icon">🔔</span>
            </div>
            <div class="intel-text">
              <div class="protocol-badge">Signal Intelligence</div>
              <h1>Notification Center</h1>
              <p>Activity stream and system alerts for your session</p>
            </div>
          </div>
          <button class="btn-execute" *ngIf="unreadCount > 0" (click)="markAllAsRead()">
            Mark all read
          </button>
        </div>

        <div class="premium-card glass animate-slide-up">
          <div class="feed-viewport">
            <div *ngIf="loading" class="sync-state">
              <div class="protocol-loader"></div>
              <p>Loading notifications...</p>
            </div>
            <div *ngIf="!loading && notifications.length > 0" class="signal-stack">
              <div *ngFor="let note of notifications" class="signal-entry" [class.read]="note.read">
                <div class="signal-marker"></div>
                <div class="signal-body">
                  <p class="content">{{ note.message }}</p>
                  <span class="timestamp">{{ note.createdAt | date:'medium' }}</span>
                </div>
                <button *ngIf="!note.read" class="btn-mark" (click)="markAsRead(note)">Mark read</button>
              </div>
            </div>
            <div *ngIf="!loading && notifications.length === 0" class="void-placeholder">
              <span class="void-icon">📡</span>
              <h3>No Signals</h3>
              <p>You have no notifications at this time.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notification-page { padding: 48px; min-height: 100vh; background: transparent; font-family: 'Outfit', sans-serif; }
    .header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; }
    .title-intelligence { display: flex; align-items: center; gap: 28px; }
    .intel-orb { position: relative; width: 68px; height: 68px; }
    .orb-ring { position: absolute; inset: -3px; border: 2px dashed #3b82f6; border-radius: 20px; animation: spin 20s linear infinite; opacity: 0.3; }
    .intel-orb .icon { position: relative; width: 68px; height: 68px; background: rgba(59, 130, 246, 0.1); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 32px; border: 1px solid rgba(255,255,255,0.05); }
    .intel-text h1 { margin: 0; font-size: 42px; font-weight: 950; color: #f8fafc; letter-spacing: -2px; line-height: 1; }
    .intel-text p { margin: 8px 0 0; color: #64748b; font-size: 19px; font-weight: 500; }
    .protocol-badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.1); color: #3b82f6; border-radius: 10px; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 12px; }
    .btn-execute { background: #3b82f6; color: white; border: none; padding: 12px 24px; border-radius: 16px; font-weight: 900; font-size: 13px; cursor: pointer; transition: all 0.3s; }
    .btn-execute:hover { background: #2563eb; transform: translateY(-2px); }
    .premium-card { background: rgba(30, 41, 59, 0.3); backdrop-filter: blur(32px); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 48px; box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3); }
    .feed-viewport { min-height: 320px; }
    .sync-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px; gap: 24px; color: #64748b; font-weight: 800; }
    .protocol-loader { width: 48px; height: 48px; border: 3px solid rgba(59, 130, 246, 0.2); border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; }
    .signal-stack { display: flex; flex-direction: column; gap: 16px; }
    .signal-entry { display: flex; gap: 20px; padding: 24px; border-radius: 24px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); transition: all 0.3s; align-items: flex-start; }
    .signal-entry:hover { background: rgba(255, 255, 255, 0.04); }
    .signal-entry.read { opacity: 0.7; }
    .signal-marker { width: 8px; height: 8px; border-radius: 50%; background: #3b82f6; margin-top: 8px; flex-shrink: 0; box-shadow: 0 0 12px #3b82f6; }
    .signal-entry.read .signal-marker { background: #475569; box-shadow: none; }
    .signal-body { flex: 1; }
    .signal-body .content { margin: 0 0 8px; font-size: 15px; font-weight: 600; color: #cbd5e1; line-height: 1.5; }
    .signal-body .timestamp { font-size: 11px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 1px; }
    .btn-mark { padding: 6px 14px; border-radius: 10px; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); color: #3b82f6; font-size: 11px; font-weight: 900; cursor: pointer; transition: all 0.3s; }
    .btn-mark:hover { background: #3b82f6; color: white; }
    .void-placeholder { padding: 80px 0; text-align: center; }
    .void-icon { font-size: 64px; display: block; margin-bottom: 24px; filter: grayscale(1); opacity: 0.2; }
    .void-placeholder h3 { margin: 0 0 8px; color: #f8fafc; font-size: 24px; font-weight: 900; }
    .void-placeholder p { color: #64748b; font-weight: 500; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-fade-in { animation: fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1); }
    .animate-slide-up { animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class NotificationListComponent implements OnInit {
  notifications: any[] = [];
  unreadCount = 0;
  loading = true;

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.notificationService.getMyNotifications().subscribe({
      next: (res: any) => {
        this.notifications = res?.data ?? res ?? [];
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
    this.notificationService.getUnreadCount().subscribe((res: any) => this.unreadCount = res?.data ?? 0);
  }

  markAsRead(note: any) {
    this.notificationService.markAsRead(note.id).subscribe(() => this.load());
  }

  markAllAsRead() {
    this.notifications.filter(n => !n.read).forEach(n => {
      this.notificationService.markAsRead(n.id).subscribe();
    });
    this.load();
  }
}
