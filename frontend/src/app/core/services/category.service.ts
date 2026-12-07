import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, Category } from '../models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private api = environment.apiUrl;
  categories = signal<Category[]>([]);

  constructor(private http: HttpClient) {}

  loadAll(type?: string) {
    const url = type ? `${this.api}/categories?type=${type}` : `${this.api}/categories`;
    return this.http.get<ApiResponse<Category[]>>(url).pipe(
      tap(res => this.categories.set(res.data))
    );
  }

  create(req: Partial<Category>) {
    return this.http.post<ApiResponse<Category>>(`${this.api}/categories`, req).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }

  update(id: number, req: Partial<Category>) {
    return this.http.put<ApiResponse<Category>>(`${this.api}/categories/${id}`, req).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }

  delete(id: number) {
    return this.http.delete<ApiResponse<void>>(`${this.api}/categories/${id}`).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }

  getForType(type: 'THU' | 'CHI'): Category[] {
    return this.categories().filter(c =>
      c.applicableType === type || c.applicableType === 'BOTH'
    );
  }
}
