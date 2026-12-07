import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ApiResponse, SemesterBudget, CategoryBudget, UpsertBudgetRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSemesterBudget(semesterId: number) {
    return this.http.get<ApiResponse<SemesterBudget>>(
      `${this.api}/budgets`, { params: { semesterId } }
    );
  }

  upsertLimit(req: UpsertBudgetRequest) {
    return this.http.put<ApiResponse<CategoryBudget>>(`${this.api}/budgets/limit`, req);
  }

  bulkUpsert(semesterId: number, limits: { categoryId: number; limitAmount: number }[]) {
    return this.http.put<ApiResponse<CategoryBudget[]>>(
      `${this.api}/budgets/limits/bulk`, { semesterId, limits }
    );
  }

  deleteLimit(id: number) {
    return this.http.delete<ApiResponse<void>>(`${this.api}/budgets/limit/${id}`);
  }
}
