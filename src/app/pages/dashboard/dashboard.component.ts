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
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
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

    this.rentalService
      .search({ status: 'PENDING', sort: 'submitted', dir: 'desc', page: 1, limit: 5 })
      .subscribe((res) => {
        this.pendingRentals.set(res.data);
        this.loadingRentals.set(false);
      });

    this.rentalService
      .search({ status: 'APPROVED', sort: 'submitted', dir: 'desc', page: 1, limit: 5 })
      .subscribe((res) => {
        this.approvedRentals.set(res.data);
        this.loadingApproved.set(false);
      });
  }
}
