import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
<div class="login-wrap">
  <div class="login-left">
    <div class="login-brand">
      <div class="brand-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></div>
      <div><div class="brand-name">VÍ SINH VIÊN</div><div class="brand-sub">Student Wallet · University Core</div></div>
    </div>
    <div class="login-hero">
      <h1 class="hero-title">Quản lý tài chính<br><span class="hero-accent">thông minh</span> cho sinh viên</h1>
      <p class="hero-desc">Theo dõi thu chi học kỳ, kiểm soát ngân sách và phân tích xu hướng tài chính — tất cả trong một nơi.</p>
      <div class="hero-features">
        <div class="feat"><div class="feat-dot" style="background:#4F46E5"></div>Ghi nhận giao dịch thu/chi</div>
        <div class="feat"><div class="feat-dot" style="background:#7C3AED"></div>Quản lý ngân sách theo học kỳ</div>
        <div class="feat"><div class="feat-dot" style="background:#0EA5E9"></div>Thống kê & biểu đồ chi tiết</div>
      </div>
    </div>
  </div>

  <div class="login-right">
    <div class="login-card">
      <h2 class="card-title">Đăng nhập</h2>
      <p class="card-sub">Nhập thông tin sinh viên để tiếp tục</p>

      <div *ngIf="error()" class="error-banner">{{ error() }}</div>

      <div class="form-group">
        <label>Mã số sinh viên (MSSV)</label>
        <input [(ngModel)]="mssv" placeholder="VD: 20246012" [disabled]="loading()" (keyup.enter)="login()" />
      </div>
      <div class="form-group">
        <label>Mật khẩu</label>
        <div class="input-wrap">
          <input [type]="showPwd() ? 'text' : 'password'" [(ngModel)]="password"
                 placeholder="••••••••" [disabled]="loading()" (keyup.enter)="login()" />
          <button class="eye-btn" (click)="showPwd.set(!showPwd())">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path *ngIf="!showPwd()" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle *ngIf="!showPwd()" cx="12" cy="12" r="3"/>
              <path *ngIf="showPwd()" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line *ngIf="showPwd()" x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          </button>
        </div>
      </div>

      <button class="login-btn" (click)="login()" [disabled]="loading()">
        <span *ngIf="!loading()">Đăng nhập</span>
        <span *ngIf="loading()" class="spinner"></span>
      </button>

      <p class="demo-hint">Demo: MSSV <strong>20246012</strong> / mật khẩu <strong>123456</strong></p>
    </div>
  </div>
</div>`,
  styles: [`
    *{box-sizing:border-box;margin:0;padding:0}
    .login-wrap{display:flex;height:100vh;font-family:'Be Vietnam Pro',system-ui,sans-serif}
    .login-left{flex:1;background:linear-gradient(135deg,#4F46E5 0%,#7C3AED 100%);padding:40px 48px;display:flex;flex-direction:column;justify-content:space-between;color:#fff}
    .login-brand{display:flex;align-items:center;gap:14px}
    .brand-icon{width:48px;height:48px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center}
    .brand-name{font-size:16px;font-weight:800;letter-spacing:.8px;display:block}
    .brand-sub{font-size:12px;opacity:.75;display:block;margin-top:2px}
    .login-hero{margin-bottom:40px}
    .hero-title{font-size:38px;font-weight:800;line-height:1.25;margin-bottom:16px}
    .hero-accent{color:#A5B4FC}
    .hero-desc{font-size:15px;opacity:.8;line-height:1.7;margin-bottom:28px;max-width:380px}
    .hero-features{display:flex;flex-direction:column;gap:10px}
    .feat{display:flex;align-items:center;gap:10px;font-size:14px;opacity:.9}
    .feat-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
    .login-right{width:480px;display:flex;align-items:center;justify-content:center;background:#F8F9FF}
    .login-card{width:100%;max-width:380px;padding:0 32px}
    .card-title{font-size:26px;font-weight:800;color:#1a1a2e;margin-bottom:6px}
    .card-sub{font-size:14px;color:#6B7280;margin-bottom:28px}
    .error-banner{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:16px}
    .form-group{margin-bottom:18px}
    label{font-size:13px;font-weight:600;color:#374151;display:block;margin-bottom:6px}
    input{width:100%;padding:10px 14px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:14px;outline:none;transition:border .15s;background:#fff}
    input:focus{border-color:#4F46E5;box-shadow:0 0 0 3px rgba(79,70,229,.1)}
    input:disabled{background:#F9FAFB;color:#9CA3AF}
    .input-wrap{position:relative}
    .input-wrap input{padding-right:42px}
    .eye-btn{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#9CA3AF;display:grid;place-items:center}
    .eye-btn:hover{color:#4F46E5}
    .login-btn{width:100%;padding:12px;background:#4F46E5;color:#fff;border:none;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer;margin-top:8px;transition:all .15s;display:flex;align-items:center;justify-content:center;height:46px}
    .login-btn:hover:not(:disabled){background:#4338CA;transform:translateY(-1px);box-shadow:0 4px 12px rgba(79,70,229,.35)}
    .login-btn:disabled{opacity:.6;cursor:not-allowed}
    .spinner{width:20px;height:20px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
    .demo-hint{font-size:12px;color:#9CA3AF;text-align:center;margin-top:16px}
    .demo-hint strong{color:#4F46E5}
    @media(max-width:768px){.login-left{display:none}.login-right{width:100%}}
  `]
})
export class LoginComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);

  mssv     = '';
  password = '';
  loading  = signal(false);
  error    = signal('');
  showPwd  = signal(false);

  login() {
    if (!this.mssv.trim() || !this.password) {
      this.error.set('Vui lòng nhập đầy đủ MSSV và mật khẩu');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.login({ mssv: this.mssv.trim(), password: this.password }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        this.error.set(e.error?.message || 'Đăng nhập thất bại, kiểm tra lại thông tin');
        this.loading.set(false);
      }
    });
  }
}
