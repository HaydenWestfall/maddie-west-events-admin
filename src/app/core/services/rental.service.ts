import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RentalRequest, RentalRequestStatus } from '../models';

const API = '/api/admin/rental-requests';

@Injectable({ providedIn: 'root' })
export class RentalService {
  private http = inject(HttpClient);

  getAll(status?: RentalRequestStatus): Observable<RentalRequest[]> {
    let params = new HttpParams().set('limit', '200');
    if (status) params = params.set('status', status);
    return this.http
      .get<{ success: boolean; data: RentalRequest[] }>(API, { params })
      .pipe(map((r) => r.data));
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

  cancel(id: string): Observable<RentalRequest> {
    return this.http
      .post<{ success: boolean; data: RentalRequest }>(`${API}/${id}/cancel`, {})
      .pipe(map((r) => r.data));
  }
}
