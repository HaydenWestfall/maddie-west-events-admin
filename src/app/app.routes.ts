import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'inquiries',
        loadComponent: () => import('./pages/inquiries/inquiries.component').then((m) => m.InquiriesComponent),
      },
      {
        path: 'inquiries/:id',
        loadComponent: () =>
          import('./pages/rental-detail/rental-detail.component').then((m) => m.RentalDetailComponent),
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('./pages/inventory/item-list/item-list.component').then((m) => m.ItemListComponent),
      },
      {
        path: 'inventory/new',
        loadComponent: () =>
          import('./pages/inventory/item-form/item-form.component').then((m) => m.ItemFormComponent),
      },
      {
        path: 'inventory/:id/edit',
        loadComponent: () =>
          import('./pages/inventory/item-form/item-form.component').then((m) => m.ItemFormComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
