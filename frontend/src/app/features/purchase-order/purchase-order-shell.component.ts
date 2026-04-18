import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { AdminPurchaseOrderListComponent } from './admin-purchase-order-list.component';
import { PurchaseOrderListComponent } from './purchase-order-list.component';

@Component({
  selector: 'app-purchase-order-shell',
  standalone: true,
  imports: [CommonModule, AdminPurchaseOrderListComponent, PurchaseOrderListComponent],
  template: `
    <ng-container *ngIf="isAdmin; else standardView">
      <app-admin-purchase-order-list></app-admin-purchase-order-list>
    </ng-container>
    <ng-template #standardView>
      <app-purchase-order-list></app-purchase-order-list>
    </ng-template>
  `
})
export class PurchaseOrderShellComponent implements OnInit {
  isAdmin = false;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.isAdmin = this.authService.hasRole('ADMIN');
  }
}
