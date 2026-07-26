import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RentalRequest, RentalRequestStatus } from '../models';
import { ADMIN_API_BASE } from '../api';

const API = `${ADMIN_API_BASE}/rental-requests`;

export type RentalSortKey =
  | 'customer'
  | 'email'
  | 'eventDate'
  | 'items'
  | 'total'
  | 'status'
  | 'submitted';

export interface RentalQuery {
  page?: number; // 1-based
  limit?: number;
  status?: RentalRequestStatus | '';
  search?: string;
  customer?: string;
  email?: string;
  dateFrom?: string; // yyyy-MM-dd
  dateTo?: string; // yyyy-MM-dd
  sort?: RentalSortKey;
  dir?: 'asc' | 'desc';
}

export interface PaginationMeta {
  current: number;
  pages: number;
  limit: number;
  total: number;
}

export interface PageResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

@Injectable({ providedIn: 'root' })
export class RentalService {
  private http = inject(HttpClient);

  /** Server-side filtered, sorted and paginated list of rental requests. */
  search(query: RentalQuery): Observable<PageResult<RentalRequest>> {
    let params = new HttpParams();
    const set = (key: string, value: unknown) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    };
    set('page', query.page);
    set('limit', query.limit);
    set('status', query.status);
    set('search', query.search);
    set('customer', query.customer);
    set('email', query.email);
    set('dateFrom', query.dateFrom);
    set('dateTo', query.dateTo);
    set('sort', query.sort);
    set('dir', query.dir);

    return this.http
      .get<{ success: boolean; data: RentalRequest[]; pagination: PaginationMeta }>(API, { params })
      .pipe(map((r) => ({ data: r.data, pagination: r.pagination })));
  }

  getById(id: string): Observable<RentalRequest> {
    return this.http
      .get<{ success: boolean; data: RentalRequest }>(`${API}/${id}`)
      .pipe(map((r) => r.data));
  }

  approve(id: string): Observable<RentalRequest> {
    return this.http
      .post<{ success: boolean; data: RentalRequest }>(`${API}/${id}/approve`, {})
      .pipe(map((r) => r.data));
  }

  reject(id: string, reason: string): Observable<RentalRequest> {
    return this.http
      .post<{ success: boolean; data: RentalRequest }>(`${API}/${id}/reject`, { reason })
      .pipe(map((r) => r.data));
  }

  markPaid(id: string): Observable<RentalRequest> {
    return this.http
      .post<{ success: boolean; data: RentalRequest }>(`${API}/${id}/mark-paid`, {})
      .pipe(map((r) => r.data));
  }

  cancel(id: string, reason: string): Observable<RentalRequest> {
    return this.http
      .post<{ success: boolean; data: RentalRequest }>(`${API}/${id}/cancel`, { reason })
      .pipe(map((r) => r.data));
  }
}
