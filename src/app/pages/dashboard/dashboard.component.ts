import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe, CurrencyPipe, UpperCasePipe } from '@angular/common';
import { HeaderComponent } from '../../layout/header/header.component';
import { StatCardComponent } from '../../shared/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { StatsService } from '../../core/services/stats.service';
import { RentalService } from '../../core/services/rental.service';
import { DashboardStats, RentalRequest } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [HeaderComponent, StatCardComponent, StatusBadgeComponent, DatePipe, CurrencyPipe, UpperCasePipe],
  template: `
    <app-header title="Dashboard" subtitle="Overview" />

    <div class="page-container">
      <div class="stats-grid">
        <app-stat-card
          label="Pending Inquiries"
          [value]="stats()?.pendingRentals ?? '—'"
          subtext="Awaiting review"
          (click)="router.navigate(['/inquiries'], { queryParams: { status: 'PENDING' } })"
          link="/inquiries"
        />
        <app-stat-card
          label="Approved Bookings"
          [value]="stats()?.upcomingRentals ?? '—'"
          subtext="Currently approved"
        />
        <app-stat-card
          label="Revenue This Month"
          [value]="(stats()?.revenueThisMonth | currency:'USD':'symbol':'1.0-0') ?? '—'"
          subtext="From paid rentals"
        />
        <app-stat-card
          label="Active Inventory"
          [value]="stats()?.activeItems ?? '—'"
          subtext="Items available to rent"
          (click)="router.navigate(['/inventory'])"
          link="/inventory"
        />
      </div>

      <div class="panels-grid">
        <div class="card">
          <div class="panel-header">
            <h3>Recent Inquiries</h3>
            <button class="btn-text btn-sm" (click)="router.navigate(['/inquiries'])">View all</button>
          </div>

          @if (loadingRentals()) {
            <div class="loading-rows">
              @for (i of [1,2,3,4,5]; track i) { <div class="loading-row"></div> }
            </div>
          } @else if (pendingRentals().length === 0) {
            <p class="empty-state">No pending inquiries.</p>
          } @else {
            <table class="mini-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date Range</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (rental of pendingRentals(); track rental._id) {
                  <tr (click)="router.navigate(['/inquiries', rental._id])">
                    <td>{{ rental.requester.name }}</td>
                    <td>{{ rental.dateRange.startDate | date:'MMM d' }} – {{ rental.dateRange.endDate | date:'MMM d, y' }}</td>
                    <td>{{ rental.totalPrice | currency }}</td>
                    <td><app-status-badge [status]="rental.status" /></td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>

        <div class="card">
          <div class="panel-header">
            <h3>Approved Bookings</h3>
            <button class="btn-text btn-sm" (click)="router.navigate(['/inquiries'], { queryParams: { status: 'APPROVED' } })">View all</button>
          </div>

          @if (loadingApproved()) {
            <div class="loading-rows">
              @for (i of [1,2,3,4,5]; track i) { <div class="loading-row"></div> }
            </div>
          } @else if (approvedRentals().length === 0) {
            <p class="empty-state">No approved bookings.</p>
          } @else {
            <div class="upcoming-list">
              @for (rental of approvedRentals(); track rental._id) {
                <div class="upcoming-item" (click)="router.navigate(['/inquiries', rental._id])">
                  <div class="upcoming-date">
                    <span class="date-month">{{ rental.dateRange.startDate | date:'MMM' | uppercase }}</span>
                    <span class="date-day">{{ rental.dateRange.startDate | date:'d' }}</span>
                  </div>
                  <div class="upcoming-info">
                    <div class="upcoming-name">{{ rental.requester.name }}</div>
                    <div class="upcoming-items">{{ rental.items.length }} item{{ rental.items.length !== 1 ? 's' : '' }}</div>
                  </div>
                  <app-status-badge [status]="rental.status" />
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }

    .panels-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .mini-table {
      width: 100%;
      border-collapse: collapse;

      th {
        font-size: 0.75rem;
        font-weight: 500;
        letter-spacing: 0;
        text-transform: none;
        color: v.$text-secondary;
        text-align: left;
        padding: 0 0 12px;
        border-bottom: 1px solid v.$border;
      }

      td {
        font-size: 0.875rem;
        color: v.$text-primary;
        padding: 13px 0;
        border-bottom: 1px solid v.$border;
      }

      tr:last-child td { border-bottom: none; }
      tbody tr { cursor: pointer; transition: color 0.15s; }
      tbody tr:hover td { color: v.$text-secondary; }
    }

    .upcoming-list { display: flex; flex-direction: column; gap: 0; }

    .upcoming-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 0;
      border-bottom: 1px solid v.$border;
      cursor: pointer;
      transition: v.$transition-base;

      &:last-child { border-bottom: none; }
      &:hover { opacity: 0.72; }
    }

    .upcoming-date {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 46px;
      flex-shrink: 0;
      background: v.$surface-subtle;
      border: 1px solid v.$border;
      border-radius: v.$radius-md;
    }

    .date-month {
      font-size: 0.5625rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: v.$text-secondary;
    }

    .date-day {
      font-family: v.$font-ui;
      font-size: 1.15rem;
      font-weight: 600;
      color: v.$text-primary;
      line-height: 1.1;
    }

    .upcoming-info { flex: 1; }
    .upcoming-name { font-size: 0.875rem; font-weight: 500; color: v.$text-primary; }
    .upcoming-items { font-size: 0.75rem; color: v.$text-secondary; margin-top: 2px; letter-spacing: 0; }

    .empty-state {
      font-size: 0.875rem;
      color: v.$text-muted;
      padding: 28px 0;
      text-align: center;
    }

    .loading-rows { display: flex; flex-direction: column; gap: 12px; }
    .loading-row {
      height: 16px;
      background: linear-gradient(90deg, v.$border 25%, #f5f5f5 50%, v.$border 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }

    @keyframes shimmer { to { background-position: -200% 0; } }
  `]
})
export class DashboardComponent implements OnInit {
  router = inject(Router);
  private statsService = inject(StatsService);
  private rentalService = inject(RentalService);

  stats = signal<DashboardStats | null>(null);
  pendingRentals = signal<RentalRequest[]>([]);
  approvedRentals = signal<RentalRequest[]>([]);
  loadingRentals = signal(true);
  loadingApproved = signal(true);

  ngOnInit(): void {
    this.statsService.getSummary().subscribe((data) => this.stats.set(data));

    this.rentalService.getAll('PENDING').subscribe((rentals) => {
      this.pendingRentals.set(rentals.slice(0, 5));
      this.loadingRentals.set(false);
    });

    this.rentalService.getAll('APPROVED').subscribe((rentals) => {
      this.approvedRentals.set(rentals.slice(0, 5));
      this.loadingApproved.set(false);
    });
  }
}
