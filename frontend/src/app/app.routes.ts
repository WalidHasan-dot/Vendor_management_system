import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [

  /* ================= AUTH ROUTES ================= */

  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register.component').then(m => m.RegisterComponent)
      },
      {
        path: 'vendor-register',
        loadComponent: () =>
          import('./features/auth/vendor-register.component').then(m => m.VendorRegisterComponent)
      }
    ]
  },

  /* ================= MAIN LAYOUT ================= */

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],

    children: [

      /* ===== DASHBOARD ===== */

      {
        path: 'dashboard/admin',
        canActivate: [roleGuard],
        data: { role: 'ADMIN' },
        runGuardsAndResolvers: 'always',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      {
        path: 'dashboard/vendor',
        canActivate: [roleGuard],
        data: { role: 'VENDOR' },
        runGuardsAndResolvers: 'always',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      {
        path: 'dashboard/finance',
        canActivate: [roleGuard],
        data: { role: 'FINANCE' },
        runGuardsAndResolvers: 'always',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      {
        path: 'dashboard/user',
        canActivate: [roleGuard],
        data: { role: 'USER' },
        loadComponent: () =>
          import('./features/dashboard/user-dashboard.component').then(m => m.UserDashboardComponent)
      },

      /* ===== USER MODULE PAGES ===== */
      {
        path: 'purchase-requests',
        canActivate: [roleGuard],
        data: { role: 'USER' },
        loadComponent: () =>
          import('./features/purchase-order/user-purchase-request-list.component').then(m => m.UserPurchaseRequestListComponent)
      },

      {
        path: 'rate-vendor',
        canActivate: [roleGuard],
        data: { role: 'USER' },
        loadComponent: () =>
          import('./features/vendor/rate-vendor-list.component').then(m => m.RateVendorListComponent)
      },

      /* ===== VENDORS ===== */

      {
        path: 'vendors',
        canActivate: [roleGuard],
        data: { role: ['ADMIN'] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/vendor/vendor-list.component').then(m => m.VendorListComponent)
          },
          {
            path: 'add',
            loadComponent: () =>
              import('./features/vendor/vendor-form.component').then(m => m.VendorFormComponent)
          },
          {
            path: 'edit/:id',
            loadComponent: () =>
              import('./features/vendor/vendor-form.component').then(m => m.VendorFormComponent)
          }
        ]
      },

/* ===== PRODUCTS ===== */

{
  path: 'products',
  canActivate: [roleGuard],
  data: { role: ['ADMIN', 'VENDOR'] },
  children: [

    {
      path: '',
      loadComponent: () =>
        import('./features/product/product-list.component')
          .then(m => m.ProductListComponent)
    },

    {
      path: 'vendor/:vendorId',
      loadComponent: () =>
        import('./features/product/product-list.component')
          .then(m => m.ProductListComponent)
    },

    {
      path: 'add',
      loadComponent: () =>
        import('./features/product/product-form.component')
          .then(m => m.ProductFormComponent)
    },

    {
      path: 'edit/:id',
      loadComponent: () =>
        import('./features/product/product-form.component')
          .then(m => m.ProductFormComponent)
    }

  ]
},

      /* ===== REQUESTED PURCHASES (ADMIN) ===== */
      {
        path: 'requested-purchases',
        canActivate: [roleGuard],
        data: { role: 'ADMIN' },
        loadComponent: () =>
          import('./features/requested-purchase/requested-purchase-list.component').then(m => m.RequestedPurchaseListComponent)
      },

      /* ===== PURCHASE ORDERS ===== */

      {
        path: 'purchase-orders',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/purchase-order/purchase-order-shell.component').then(m => m.PurchaseOrderShellComponent)
          },
          {
            path: 'add',
            loadComponent: () =>
              import('./features/purchase-order/purchase-order-form.component').then(m => m.PurchaseOrderFormComponent)
          },
          {
            path: 'requests/add',
            loadComponent: () =>
              import('./features/purchase-order/purchase-request-form.component').then(m => m.PurchaseRequestFormComponent)
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/purchase-order/purchase-order-detail.component').then(m => m.PurchaseOrderDetailComponent)
          },
          {
            path: ':id/tracker',
            loadComponent: () =>
              import('./features/purchase-order/purchase-order-tracker.component').then(m => m.PurchaseOrderTrackerComponent)
          },
          {
            path: ':id/invoice',
            canActivate: [roleGuard],
            data: { role: 'VENDOR' },
            loadComponent: () =>
              import('./features/vendor/vendor-invoice-form.component').then(m => m.VendorInvoiceFormComponent)
          }
        ]
      },

      /* ===== INVOICES ===== */

      {
        path: 'invoices',
        canActivate: [roleGuard],
        data: { role: ['ADMIN', 'FINANCE', 'VENDOR'] },
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./features/invoice/invoice-list.component').then(m => m.InvoiceListComponent)
            },
            {
                path: ':id/view',
                loadComponent: () =>
                    import('./features/invoice/invoice-detail.component').then(m => m.InvoiceDetailComponent)
            }
        ]
      },

      /* ===== PAYMENTS ===== */

      {
        path: 'payments',
        canActivate: [roleGuard],
        data: { role: ['ADMIN', 'FINANCE', 'VENDOR'] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/payment/payment-list.component').then(m => m.PaymentListComponent)
          },
          {
            path: ':id/payslip',
            loadComponent: () =>
              import('./features/payment/payment-payslip.component').then(m => m.PaymentPayslipComponent)
          }
        ]
      },

      {
        path: 'payslip/:id',
        loadComponent: () =>
          import('./features/payment/payment-payslip.component').then(m => m.PaymentPayslipComponent),
        canActivate: [roleGuard],
        data: { role: ['ADMIN', 'FINANCE', 'VENDOR'] }
      },

      /* ===== USERS ===== */

      {
        path: 'users',
        canActivate: [roleGuard],
        data: { role: ['ADMIN'] },
        loadComponent: () =>
          import('./features/user/user-list.component').then(m => m.UserListComponent)
      },

      /* ===== NOTIFICATIONS ===== */

      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notification/notification-list.component').then(m => m.NotificationListComponent)
      },

      /* ===== REPORTS ===== */

      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { role: ['ADMIN', 'FINANCE'] },
        loadComponent: () =>
          import('./features/report/report-list.component').then(m => m.ReportListComponent)
      },

      /* ===== DEFAULT ===== */

      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/redirect.component').then(m => m.RedirectComponent)
      }

    ]
  },

  {
    path: '**',
    redirectTo: 'auth/login'
  }

];













// import { Routes } from '@angular/router';
// import { authGuard } from './core/guards/auth.guard';
// import { roleGuard } from './core/guards/role.guard';
// import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

// export const routes: Routes = [
//     {
//         path: 'auth',
//         children: [
//             {
//                 path: 'login',
//                 loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
//             },
//             {
//                 path: 'register',
//                 loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent)
//             },
//             {
//                 path: 'vendor-register',
//                 loadComponent: () => import('./features/auth/vendor-register.component').then(m => m.VendorRegisterComponent)
//             }
//         ]
//     },
//     {
//         path: '',
//         component: MainLayoutComponent,
//         canActivate: [authGuard],
//         children: [
//             {
//                 path: 'dashboard',
//                 loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
//             },
//             {
//                 path: 'vendor-approvals',
//                 canActivate: [roleGuard],
//                 data: { role: 'ADMIN' },
//                 loadComponent: () => import('./features/vendor/vendor-approval.component').then(m => m.VendorApprovalComponent)
//             },
//             {
//                 path: 'reports',
//                 canActivate: [roleGuard],
//                 data: { role: ['ADMIN', 'FINANCE'] },
//                 loadComponent: () => import('./features/report/report-list.component').then(m => m.ReportListComponent)
//             },
//             {
//                 path: 'vendors',
//                 children: [
//                     {
//                         path: '',
//                         loadComponent: () => import('./features/vendor/vendor-list.component').then(m => m.VendorListComponent)
//                     },
//                     {
//                         path: 'add',
//                         loadComponent: () => import('./features/vendor/vendor-form.component').then(m => m.VendorFormComponent)
//                     },
//                     {
//                         path: 'edit/:id',
//                         loadComponent: () => import('./features/vendor/vendor-form.component').then(m => m.VendorFormComponent)
//                     }
//                 ]
//             },
//             {
//                 path: 'products',
//                 children: [
//                     {
//                         path: '',
//                         loadComponent: () => import('./features/product/product-list.component').then(m => m.ProductListComponent)
//                     },
//                     {
//                         path: 'add',
//                         loadComponent: () => import('./features/product/product-form.component').then(m => m.ProductFormComponent)
//                     },
//                     {
//                         path: 'edit/:id',
//                         loadComponent: () => import('./features/product/product-form.component').then(m => m.ProductFormComponent)
//                     }
//                 ]
//             },
//             {
//                 path: 'purchase-orders',
//                 children: [
//                     {
//                         path: '',
//                         loadComponent: () => import('./features/purchase-order/purchase-order-list.component').then(m => m.PurchaseOrderListComponent)
//                     },
//                     {
//                         path: 'add',
//                         loadComponent: () => import('./features/purchase-order/purchase-order-form.component').then(m => m.PurchaseOrderFormComponent)
//                     },
//                     {
//                         path: 'requests/add',
//                         loadComponent: () => import('./features/purchase-order/purchase-request-form.component').then(m => m.PurchaseRequestFormComponent)
//                     },
//                     {
//                         path: ':id',
//                         loadComponent: () => import('./features/purchase-order/purchase-order-detail.component').then(m => m.PurchaseOrderDetailComponent)
//                     },
//                     {
//                         path: ':id/tracker',
//                         loadComponent: () => import('./features/purchase-order/purchase-order-tracker.component').then(m => m.PurchaseOrderTrackerComponent)
//                     },
//                     {
//                         path: ':id/invoice',
//                         canActivate: [roleGuard],
//                         data: { role: 'VENDOR' },
//                         loadComponent: () => import('./features/vendor/vendor-invoice-form.component').then(m => m.VendorInvoiceFormComponent)
//                     }
//                 ]
//             },
//             {
//                 path: 'invoices',
//                 children: [
//                     {
//                         path: '',
//                         canActivate: [roleGuard],
//                         data: { role: ['ADMIN', 'FINANCE', 'VENDOR'] },
//                         loadComponent: () => import('./features/invoice/invoice-list.component').then(m => m.InvoiceListComponent)
//                     },
//                     {
//                         path: ':id/pay',
//                         canActivate: [roleGuard],
//                         data: { role: 'FINANCE' },
//                         loadComponent: () => import('./features/payment/payment-form.component').then(m => m.PaymentFormComponent)
//                     }
//                 ]
//             },
//             {
//                 path: 'payments',
//                 canActivate: [roleGuard],
//                 data: { role: ['ADMIN', 'FINANCE', 'VENDOR'] },
//                 children: [
//                     {
//                         path: '',
//                         loadComponent: () => import('./features/payment/payment-list.component').then(m => m.PaymentListComponent)
//                     },
//                     {
//                         path: ':id/payslip',
//                         canActivate: [roleGuard],
//                         data: { role: ['ADMIN', 'FINANCE'] },
//                         loadComponent: () => import('./features/payment/payment-payslip.component').then(m => m.PaymentPayslipComponent)
//                     }
//                 ]
//             },
//             {
//                 path: 'users',
//                 canActivate: [roleGuard],
//                 data: { role: 'ADMIN' },
//                 loadComponent: () => import('./features/user/user-list.component').then(m => m.UserListComponent)
//             },
//             {
//                 path: 'audit-logs',
//                 canActivate: [roleGuard],
//                 data: { role: 'ADMIN' },
//                 loadComponent: () => import('./features/audit-log/audit-log-list.component').then(m => m.AuditLogListComponent)
//             },
//             {
//                 path: 'notifications',
//                 loadComponent: () => import('./features/notification/notification-list.component').then(m => m.NotificationListComponent)
//             },
//             {
//                 path: '',
//                 redirectTo: 'dashboard',
//                 pathMatch: 'full'
//             }
//         ]
//     },
//     {
//         path: '**',
//         redirectTo: 'dashboard'
//     }
// ];
