import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Item } from '../models';
import { ADMIN_API_BASE } from '../api';

const ADMIN_API = `${ADMIN_API_BASE}/items`;
const IMAGE_API = `${ADMIN_API_BASE}/images`;

@Injectable({ providedIn: 'root' })
export class ItemService {
  private http = inject(HttpClient);

  /** Uploads an image file to R2 and resolves to its public URL. */
  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http
      .post<{ success: boolean; data: { url: string } }>(IMAGE_API, formData)
      .pipe(map((r) => r.data.url));
  }

  getAll(params: { name?: string; category?: string } = {}): Observable<Item[]> {
    let httpParams = new HttpParams().set('limit', '200');
    if (params.name) httpParams = httpParams.set('name', params.name);
    if (params.category) httpParams = httpParams.set('category', params.category);
    return this.http
      .get<{ success: boolean; data: Item[] }>(ADMIN_API, { params: httpParams })
      .pipe(map((r) => r.data));
  }

  getById(id: string): Observable<Item> {
    return this.http
      .get<{ success: boolean; data: Item }>(`${ADMIN_API}/${id}`)
      .pipe(map((r) => r.data));
  }

  create(item: object): Observable<Item> {
    return this.http
      .post<{ success: boolean; data: Item }>(ADMIN_API, item)
      .pipe(map((r) => r.data));
  }

  update(id: string, item: object): Observable<Item> {
    return this.http
      .put<{ success: boolean; data: Item }>(`${ADMIN_API}/${id}`, item)
      .pipe(map((r) => r.data));
  }

  softDelete(id: string): Observable<void> {
    return this.http
      .delete<{ success: boolean }>(`${ADMIN_API}/${id}`)
      .pipe(map(() => undefined));
  }

  restore(id: string, item: Item): Observable<Item> {
    return this.update(id, {
      name: item.name,
      description: item.description ?? '',
      images: item.images,
      category: item.category ?? '',
      totalQuantity: item.totalQuantity,
      price: item.price,
      metadata: item.metadata,
      active: true,
    });
  }

  getCategories(): Observable<string[]> {
    return this.getAll().pipe(
      map((items) =>
        [...new Set(items.map((i) => i.category).filter((c): c is string => !!c))].sort()
      )
    );
  }
}
