import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { DashboardStats } from '../models';

interface PaginatedResponse {
  success: boolean;
  data: unknown[];
  pagination?: { total: number };
}

@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);

  getSummary(): Observable<DashboardStats> {
    const pending$ = this.http.get<PaginatedResponse>(
      '/api/admin/rental-requests?status=PENDING&page=1&limit=1'
    );
    const approved$ = this.http.get<PaginatedResponse>(
      '/api/admin/rental-requests?status=APPROVED&page=1&limit=1'
    );
    const items$ = this.http.get<PaginatedResponse>('/api/items?page=1&limit=1');

    return forkJoin([pending$, approved$, items$]).pipe(
      map(([pending, approved, items]) => ({
        pendingRentals: pending.pagination?.total ?? 0,
        upcomingRentals: approved.pagination?.total ?? 0,
        revenueThisMonth: 0,
        activeItems: items.pagination?.total ?? 0,
      }))
    );
  }
}
