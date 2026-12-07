import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, Semester } from '../models';

@Injectable({ providedIn: 'root' })
export class SemesterService {
  private api = environment.apiUrl;
  semesters = signal<Semester[]>([]);
  currentSemester = signal<Semester | null>(null);

  constructor(private http: HttpClient) {}

  loadAll() {
    return this.http.get<ApiResponse<Semester[]>>(`${this.api}/semesters`).pipe(
      tap(res => this.semesters.set(res.data))
    );
  }

  loadCurrent() {
    return this.http.get<ApiResponse<Semester>>(`${this.api}/semesters/current`).pipe(
      tap(res => this.currentSemester.set(res.data))
    );
  }

  create(req: Partial<Semester>) {
    return this.http.post<ApiResponse<Semester>>(`${this.api}/semesters`, req).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }

  update(id: number, req: Partial<Semester>) {
    return this.http.put<ApiResponse<Semester>>(`${this.api}/semesters/${id}`, req).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }

  delete(id: number) {
    return this.http.delete<ApiResponse<void>>(`${this.api}/semesters/${id}`).pipe(
      tap(() => this.loadAll().subscribe())
    );
  }
}
