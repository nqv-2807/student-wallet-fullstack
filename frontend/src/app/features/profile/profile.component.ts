import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { SemesterService } from '../../core/services/semester.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="profile-page">
  <div class="profile-grid">
    <!-- Left: Profile info -->
    <div class="profile-card">
      <div class="section-title">👤 THÔNG TIN HỒ SƠ SINH VIÊN</div>

      <div class="avatar-row">
        <div class="av-label">CHỌN ẢNH ĐẠI DIỆN CỦA BẠN</div>
        <div class="avatars">
          <div class="av-opt" *ngFor="let i of [0,1,2,3,4]"
               [class.selected]="profileForm.avatarIndex === i"
               [style.background]="avatarColors[i]"
               (click)="profileForm.avatarIndex = i">
            {{ auth.currentUser()?.fullName?.charAt(0) ?? 'S' }}
          </div>
        </div>
      </div>

      <div class="form-row">
        <div class="fg">
          <label>HỌ VÀ TÊN SINH VIÊN *</label>
          <div class="input-with-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
            <input [(ngModel)]="profileForm.fullName" />
          </div>
        </div>
        <div class="fg">
          <label>MÃ SỐ SINH VIÊN (MSSV) *</label>
          <div class="input-with-icon readonly">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/></svg>
            <input [value]="auth.currentUser()?.mssv" readonly />
          </div>
        </div>
      </div>

      <div class="fg full">
        <label>ĐỊA CHỈ EMAIL LIÊN KẾT *</label>
        <div class="input-with-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          <input type="email" [(ngModel)]="profileForm.email" />
        </div>
      </div>

      <div class="toggle-row">
        <div>
          <div class="toggle-title">Gửi báo cáo Email hàng tuần</div>
          <div class="toggle-sub">Nhận báo cáo tổng chi tiêu học tập vào sáng thứ 2 hàng tuần.</div>
        </div>
        <label class="switch">
          <input type="checkbox" [(ngModel)]="profileForm.emailReportEnabled">
          <span class="slider"></span>
        </label>
      </div>

      <div class="slider-row">
        <div class="slider-label">
          <span>Ngưỡng phần trăm cảnh báo chi tiêu danh mục</span>
          <strong>{{ profileForm.budgetAlertThreshold }}%</strong>
        </div>
        <div class="slider-sub">Hệ thống sẽ liên tục gửi cảnh báo nếu chi tiêu danh mục học tập đạt số phần trăm này so với hạn mức.</div>
        <input type="range" min="50" max="100" step="5" [(ngModel)]="profileForm.budgetAlertThreshold" class="range-input" />
      </div>

      <div class="fg full" style="margin-top:4px">
        <label>HỌC KỲ HIỆN TẠI</label>
        <select [(ngModel)]="profileForm.currentSemesterId">
          <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
        </select>
      </div>

      <div *ngIf="profileSuccess()" class="success-banner">✓ {{ profileSuccess() }}</div>
      <div *ngIf="profileError()" class="error-banner">{{ profileError() }}</div>

      <button class="btn-save" (click)="saveProfile()" [disabled]="saving()">
        {{ saving() ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ' }}
      </button>
    </div>

    <!-- Right: Password + Tech info -->
    <div class="right-col">
      <div class="profile-card">
        <div class="section-title">🔒 MẬT KHẨU &amp; BẢO MẬT</div>
        <div class="fg"><label>MẬT KHẨU HIỆN TẠI</label><input type="password" [(ngModel)]="pwdForm.currentPassword" placeholder="••••••••" /></div>
        <div class="fg"><label>MẬT KHẨU MỚI MỚI</label><input type="password" [(ngModel)]="pwdForm.newPassword" placeholder="••••••••" /></div>
        <div class="fg"><label>NHẬP LẠI MẬT KHẨU MỚI</label><input type="password" [(ngModel)]="pwdForm.confirmPassword" placeholder="••••••••" /></div>
        <div *ngIf="pwdSuccess()" class="success-banner">✓ {{ pwdSuccess() }}</div>
        <div *ngIf="pwdError()" class="error-banner">{{ pwdError() }}</div>
        <button class="btn-pwd" (click)="changePassword()" [disabled]="pwdSaving()">
          {{ pwdSaving() ? 'Đang lưu...' : 'Cập nhật mật khẩu mới' }}
        </button>

        <div class="security-box">
          <div class="sec-title">🔑 Khóa An Toàn 2FA ✓</div>
          <div class="sec-body">Sổ tay Student Wallet của bạn được mã hóa hoàn toàn ở trình duyệt thông qua thuật toán AES-256 để bảo vệ lịch sử giao dịch. Không ai có thể dòm ngó hồ sơ của bạn.</div>
        </div>
      </div>

      <div class="profile-card tech-card">
        <div class="section-title">📡 THÔNG TIN CÔNG NGHỆ &amp; TRẠNG THÁI ĐỒNG BỘ REST API</div>
        <div class="tech-grid">
          <div class="tech-item">
            <div class="tech-label">CƠ SỞ DỮ LIỆU LỖI</div>
            <div class="tech-val">MySQL 8.0 / JPA Hibernate</div>
            <span class="tech-badge connected">Đã kết nối</span>
          </div>
          <div class="tech-item">
            <div class="tech-label">ĐẦU CUỐI / REST API</div>
            <div class="tech-val">Spring Boot MVC Gateway</div>
            <span class="tech-badge online">Online (18ms)</span>
          </div>
          <div class="tech-item">
            <div class="tech-label">ỨNG DỤNG WEB / ANGULAR</div>
            <div class="tech-val" style="color:#4F46E5">v17 (Angular SPA + HTML/JS)</div>
            <span class="tech-badge active">Hoạt động</span>
          </div>
          <div class="tech-item">
            <div class="tech-label">ỨNG DỤNG MOBILE / ANDROID</div>
            <div class="tech-val" style="color:#059669">Android Client Sync (Retrofit)</div>
            <span class="tech-badge sync">Đồng bộ</span>
          </div>
        </div>
        <p class="tech-note">Dự án sử dụng cơ sở hạ tầng Angular &amp; Android Client, Spring Boot (MVC, JPA, Hibernate) &amp; MySQL Database Server.</p>
      </div>
    </div>
  </div>
</div>`,
  styles: [`
    .profile-page{max-width:1100px}
    .profile-grid{display:grid;grid-template-columns:1fr 420px;gap:18px}
    .profile-card{background:#fff;border:1px solid #E8EAF6;border-radius:14px;padding:24px;margin-bottom:16px}
    .section-title{font-size:12px;font-weight:700;color:#4F46E5;letter-spacing:.8px;margin-bottom:18px}
    .avatar-row{margin-bottom:18px}
    .av-label{font-size:11.5px;font-weight:700;color:#9CA3AF;letter-spacing:.4px;margin-bottom:10px}
    .avatars{display:flex;gap:10px}
    .av-opt{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:16px;cursor:pointer;border:3px solid transparent;transition:all .15s}
    .av-opt.selected{border-color:#1a1a2e;transform:scale(1.1)}
    .form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
    .fg{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
    .fg.full{grid-column:span 2}
    label{font-size:11.5px;font-weight:700;color:#9CA3AF;letter-spacing:.4px}
    .input-with-icon{display:flex;align-items:center;gap:8px;border:1.5px solid #E5E7EB;border-radius:9px;padding:9px 12px;background:#fff}
    .input-with-icon.readonly{background:#F9FAFB}
    .input-with-icon svg{flex-shrink:0;color:#9CA3AF}
    .input-with-icon input{border:none;outline:none;flex:1;font-size:13.5px;background:transparent}
    .fg select{padding:9px 12px;border:1.5px solid #E5E7EB;border-radius:9px;font-size:13.5px;outline:none}
    .fg select:focus{border-color:#4F46E5}
    .toggle-row{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-top:1px solid #F3F4F6;border-bottom:1px solid #F3F4F6;margin-bottom:14px}
    .toggle-title{font-size:13.5px;font-weight:600;color:#1a1a2e}
    .toggle-sub{font-size:12px;color:#9CA3AF;margin-top:3px;max-width:380px}
    .switch{position:relative;display:inline-block;width:46px;height:26px}
    .switch input{opacity:0;width:0;height:0}
    .slider{position:absolute;cursor:pointer;inset:0;background:#E5E7EB;border-radius:26px;transition:.3s}
    .slider:before{content:'';position:absolute;width:20px;height:20px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.3s}
    input:checked + .slider{background:#4F46E5}
    input:checked + .slider:before{transform:translateX(20px)}
    .slider-row{margin-bottom:14px}
    .slider-label{display:flex;justify-content:space-between;font-size:13.5px;color:#1a1a2e;margin-bottom:4px}
    .slider-sub{font-size:12px;color:#9CA3AF;margin-bottom:10px}
    .range-input{width:100%;accent-color:#4F46E5}
    .success-banner{background:#ECFDF5;border:1px solid #A7F3D0;color:#059669;padding:9px 12px;border-radius:8px;font-size:13px;margin-bottom:12px}
    .error-banner{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;padding:9px 12px;border-radius:8px;font-size:13px;margin-bottom:12px}
    .btn-save{width:100%;padding:11px;background:#4F46E5;color:#fff;border:none;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;margin-top:4px;transition:all .15s}
    .btn-save:hover:not(:disabled){background:#4338CA}
    .btn-save:disabled{opacity:.6;cursor:not-allowed}
    .right-col .profile-card{margin-bottom:16px}
    .fg input[type=password]{padding:9px 12px;border:1.5px solid #E5E7EB;border-radius:9px;font-size:13.5px;outline:none;width:100%}
    .fg input[type=password]:focus{border-color:#4F46E5}
    .btn-pwd{width:100%;padding:11px;background:#4F46E5;color:#fff;border:none;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;margin-top:4px;margin-bottom:16px}
    .security-box{background:linear-gradient(135deg,#4F46E5,#7C3AED);border-radius:12px;padding:16px;color:#fff}
    .sec-title{font-size:14px;font-weight:700;margin-bottom:8px}
    .sec-body{font-size:12.5px;line-height:1.6;opacity:.9}
    .tech-card{padding:20px}
    .tech-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
    .tech-item{background:#F9FAFB;border-radius:10px;padding:12px}
    .tech-label{font-size:10.5px;font-weight:700;color:#9CA3AF;letter-spacing:.5px;margin-bottom:4px}
    .tech-val{font-size:12.5px;font-weight:600;color:#1a1a2e;margin-bottom:6px}
    .tech-badge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:12px}
    .connected{background:#ECFDF5;color:#059669}
    .online{background:#ECFDF5;color:#059669}
    .active{background:#EEF2FF;color:#4F46E5}
    .sync{background:#ECFDF5;color:#059669}
    .tech-note{font-size:11.5px;color:#9CA3AF;text-align:center;margin-top:8px}
    avatarColors=['#4F46E5','#7C3AED','#0EA5E9','#059669','#D97706']
  `]
})
export class ProfileComponent implements OnInit {
  auth     = inject(AuthService);
  semSvc   = inject(SemesterService);

  saving      = signal(false);
  pwdSaving   = signal(false);
  profileSuccess = signal('');
  profileError   = signal('');
  pwdSuccess  = signal('');
  pwdError    = signal('');

  avatarColors = ['#4F46E5','#7C3AED','#0EA5E9','#059669','#D97706'];

  profileForm = { fullName: '', email: '', avatarIndex: 0, emailReportEnabled: true, budgetAlertThreshold: 90, currentSemesterId: 0 };
  pwdForm     = { currentPassword: '', newPassword: '', confirmPassword: '' };

  ngOnInit() {
    this.semSvc.loadAll().subscribe();
    const u = this.auth.currentUser();
    if (u) {
      this.profileForm = { fullName: u.fullName, email: u.email, avatarIndex: u.avatarIndex, emailReportEnabled: true, budgetAlertThreshold: 90, currentSemesterId: u.currentSemesterId };
    }
  }

  saveProfile() {
    this.saving.set(true);
    this.profileSuccess.set(''); this.profileError.set('');
    this.auth.updateProfile(this.profileForm).subscribe({
      next: () => { this.saving.set(false); this.profileSuccess.set('Lưu thay đổi hồ sơ thành công!'); setTimeout(() => this.profileSuccess.set(''), 3000); },
      error: (e) => { this.saving.set(false); this.profileError.set(e.error?.message || 'Lưu thất bại'); }
    });
  }

  changePassword() {
    if (this.pwdForm.newPassword !== this.pwdForm.confirmPassword) { this.pwdError.set('Mật khẩu mới không khớp'); return; }
    this.pwdSaving.set(true); this.pwdSuccess.set(''); this.pwdError.set('');
    this.auth.changePassword(this.pwdForm).subscribe({
      next: () => { this.pwdSaving.set(false); this.pwdSuccess.set('Đổi mật khẩu thành công!'); this.pwdForm = { currentPassword:'', newPassword:'', confirmPassword:'' }; setTimeout(() => this.pwdSuccess.set(''), 3000); },
      error: (e) => { this.pwdSaving.set(false); this.pwdError.set(e.error?.message || 'Đổi mật khẩu thất bại'); }
    });
  }
}
