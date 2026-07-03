import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { HeaderComponent } from '../../layout/header/header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { RentalService } from '../../core/services/rental.service';
import { RentalRequest, RentalRequestStatus } from '../../core/models';

type Tab = 'all' | RentalRequestStatus;

@Component({
  selector: 'app-inquiries',
  standalone: true,
  imports: [HeaderComponent, StatusBadgeComponent, DatePipe, CurrencyPipe],
  template: `
    <app-header title="Inquiries" subtitle="Manage rental requests" />

    <div class="page-container">
      <div class="tabs">
        @for (tab of tabs; track tab.value) {
          <button class="tab" [class.active]="activeTab() === tab.value" (click)="setTab(tab.value)">
            {{ tab.label }}
            @if (tab.value === 'PENDING' && pendingCount() > 0) {
              <span class="tab-badge">{{ pendingCount() }}</span>
            }
          </button>
        }
      </div>

      <div class="card" style="padding: 0; overflow: hidden;">
        @if (loading()) {
          <div class="table-loading">
            @for (i of [1,2,3,4,5,6,7,8]; track i) {
              <div class="loading-row"></div>
            }
          </div>
        } @else if (rentals().length === 0) {
          <div class="empty-state">
            <span class="material-symbols-outlined empty-icon">inbox</span>
            <p>No {{ activeTab() === 'all' ? '' : activeTab().toLowerCase() + ' ' }}inquiries found.</p>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Event Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              @for (rental of rentals(); track rental._id) {
                <tr (click)="router.navigate(['/inquiries', rental._id])">
                  <td class="td-name">{{ rental.requester.name }}</td>
                  <td class="td-secondary">{{ rental.requester.email }}</td>
                  <td>{{ rental.dateRange.startDate | date:'MMM d, y' }}</td>
                  <td class="td-secondary">{{ rental.items.length }}</td>
                  <td>{{ rental.totalPrice | currency }}</td>
                  <td><app-status-badge [status]="rental.status" /></td>
                  <td class="td-secondary">{{ rental.createdAt | date:'MMM d, y' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .tabs {
      display: flex;
      border-bottom: 1px solid v.$border;
      margin-bottom: 20px;
      gap: 4px;
    }

    .tab {
      background: none;
      border: none;
      padding: 11px 14px;
      font-family: v.$font-ui;
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: v.$text-secondary;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      transition: v.$transition-base;
      display: flex;
      align-items: center;
      gap: 7px;

      &:hover { color: v.$text-primary; }
      &.active { color: v.$text-primary; border-bottom-color: v.$text-primary; }
    }

    .tab-badge {
      background: #fdf6e3;
      color: v.$status-pending;
      border: 1px solid #f2e2b8;
      font-size: 0.6875rem;
      padding: 0 6px;
      min-width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: v.$radius-pill;
      font-weight: 600;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;

      th {
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
        color: v.$text-secondary;
        text-align: left;
        padding: 13px 20px;
        background: v.$surface-subtle;
        border-bottom: 1px solid v.$border;
        white-space: nowrap;

        &:first-child { border-top-left-radius: v.$radius-lg; }
        &:last-child { border-top-right-radius: v.$radius-lg; }
      }

      td {
        font-size: 0.875rem;
        color: v.$text-primary;
        padding: 14px 20px;
        border-bottom: 1px solid v.$border;
      }

      tbody tr:last-child td { border-bottom: none; }
      tbody tr { cursor: pointer; transition: background 0.15s; }
      tbody tr:hover { background: v.$surface-subtle; }
    }

    .td-name { font-weight: 500; }
    .td-secondary { color: v.$text-secondary; }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px 24px;
      gap: 12px;
      color: v.$text-muted;
    }

    .empty-icon { font-size: 40px; opacity: 0.4; }

    .table-loading { padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .loading-row {
      height: 20px;
      background: linear-gradient(90deg, v.$border 25%, #f5f5f5 50%, v.$border 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }

    @keyframes shimmer { to { background-position: -200% 0; } }
  `]
})
export class InquiriesComponent implements OnInit {
  router = inject(Router);
  private route = inject(ActivatedRoute);
  private rentalService = inject(RentalService);

  tabs: { label: string; value: Tab }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Rejected', value: 'REJECTED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  activeTab = signal<Tab>('all');
  rentals = signal<RentalRequest[]>([]);
  loading = signal(true);
  pendingCount = signal(0);

  ngOnInit(): void {
    const statusParam = this.route.snapshot.queryParamMap.get('status') as Tab | null;
    if (statusParam) this.activeTab.set(statusParam);

    this.loadRentals();
    this.rentalService.getAll('PENDING').subscribe((r) => this.pendingCount.set(r.length));
  }

  setTab(tab: Tab): void {
    this.activeTab.set(tab);
    this.loadRentals();
  }

  private loadRentals(): void {
    this.loading.set(true);
    const status = this.activeTab() === 'all' ? undefined : (this.activeTab() as RentalRequestStatus);
    this.rentalService.getAll(status).subscribe((rentals) => {
      this.rentals.set(rentals);
      this.loading.set(false);
    });
  }
}
