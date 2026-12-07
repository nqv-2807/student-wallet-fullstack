import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, LoginRequest, LoginResponse, UpdateProfileRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = environment.apiUrl;
  currentUser = signal<LoginResponse | null>(this.loadUser());

  constructor(private http: HttpClient, private router: Router) {}

  login(req: LoginRequest) {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.api}/auth/login`, req).pipe(
      tap(res => {
        localStorage.setItem('sw_token', res.data.token);
        localStorage.setItem('sw_user', JSON.stringify(res.data));
        this.currentUser.set(res.data);
      })
    );
  }

  logout() {
    localStorage.removeItem('sw_token');
    localStorage.removeItem('sw_user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  updateProfile(req: UpdateProfileRequest) {
    return this.http.put<ApiResponse<LoginResponse>>(`${this.api}/students/me`, req).pipe(
      tap(res => {
        localStorage.setItem('sw_user', JSON.stringify(res.data));
        this.currentUser.set(res.data);
      })
    );
  }

  changePassword(req: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    return this.http.put<ApiResponse<void>>(`${this.api}/students/me/password`, req);
  }

  private loadUser(): LoginResponse | null {
    try { return JSON.parse(localStorage.getItem('sw_user') || 'null'); }
    catch { return null; }
  }
}
