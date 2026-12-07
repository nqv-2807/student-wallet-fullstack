import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, PageResponse, Transaction, CreateTransactionRequest,
  TransactionSearchParams, SemesterSummary, MonthlyStatItem, CategoryBreakdownItem
} from '../models';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  create(req: CreateTransactionRequest) {
    return this.http.post<ApiResponse<Transaction>>(`${this.api}/transactions`, req);
  }

  update(id: number, req: Partial<CreateTransactionRequest>) {
    return this.http.put<ApiResponse<Transaction>>(`${this.api}/transactions/${id}`, req);
  }

  delete(id: number) {
    return this.http.delete<ApiResponse<void>>(`${this.api}/transactions/${id}`);
  }

  search(params: TransactionSearchParams) {
    let p = new HttpParams();
    if (params.keyword)    p = p.set('keyword',    params.keyword);
    if (params.type)       p = p.set('type',       params.type);
    if (params.categoryId) p = p.set('categoryId', params.categoryId);
    if (params.semesterId) p = p.set('semesterId', params.semesterId);
    if (params.status)     p = p.set('status',     params.status);
    if (params.fromDate)   p = p.set('fromDate',   params.fromDate);
    if (params.toDate)     p = p.set('toDate',     params.toDate);
    p = p.set('page',    params.page    ?? 0);
    p = p.set('size',    params.size    ?? 20);
    p = p.set('sortBy',  params.sortBy  ?? 'transactionDate');
    p = p.set('sortDir', params.sortDir ?? 'desc');
    return this.http.get<ApiResponse<PageResponse<Transaction>>>(`${this.api}/transactions`, { params: p });
  }

  getSummary(semesterId: number) {
    return this.http.get<ApiResponse<SemesterSummary>>(
      `${this.api}/transactions/summary`, { params: { semesterId } }
    );
  }

  getRecent(semesterId: number, limit = 5) {
    return this.http.get<ApiResponse<Transaction[]>>(
      `${this.api}/transactions/recent`, { params: { semesterId, limit } }
    );
  }

  getMonthlyStats(semesterId: number) {
    return this.http.get<ApiResponse<MonthlyStatItem[]>>(
      `${this.api}/transactions/monthly-stats`, { params: { semesterId } }
    );
  }

  getCategoryBreakdown(semesterId: number) {
    return this.http.get<ApiResponse<CategoryBreakdownItem[]>>(
      `${this.api}/transactions/category-breakdown`, { params: { semesterId } }
    );
  }

  exportExcel(semesterId: number) {
    return this.http.get(`${this.api}/transactions/export`, {
      params: { semesterId },
      responseType: 'blob'
    });
  }
}
