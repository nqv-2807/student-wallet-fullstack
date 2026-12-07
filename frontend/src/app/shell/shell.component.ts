import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';
import { SemesterService } from '../core/services/semester.service';
import { CategoryService } from '../core/services/category.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
<div class="shell">
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
      </div>
      <div><span class="brand-name">VÍ SINH VIÊN</span><span class="brand-sub">STUDENT WALLET</span></div>
    </div>
    <nav class="sidebar-nav">
      <a routerLink="/dashboard"    routerLinkActive="active" class="nav-item"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>Tổng quan</a>
      <a routerLink="/transactions" routerLinkActive="active" class="nav-item"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>Sổ giao dịch</a>
      <a routerLink="/budget"       routerLinkActive="active" class="nav-item"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>Ngân sách học kỳ</a>
      <a routerLink="/analytics"    routerLinkActive="active" class="nav-item"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>Thống kê chi tiết</a>
      <a routerLink="/profile"      routerLinkActive="active" class="nav-item"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>Tài khoản & Hồ sơ</a>
    </nav>
    <div class="sidebar-user">
      <div class="user-avatar" [style.background]="avatarColors[auth.currentUser()?.avatarIndex ?? 0]">{{ auth.currentUser()?.fullName?.charAt(0) }}</div>
      <div class="user-info">
        <span class="user-name">{{ auth.currentUser()?.fullName }}</span>
        <span class="user-mssv">MSSV: {{ auth.currentUser()?.mssv }}</span>
      </div>
      <button class="logout-btn" (click)="auth.logout()">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Đăng xuất
      </button>
    </div>
  </aside>
  <main class="main-content">
    <header class="topbar">
      <div class="topbar-left">
        <span class="breadcrumb-system">🎓 University Core</span>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-sem">{{ semSvc.currentSemester()?.name }}</span>
      </div>
      <div class="topbar-right">
        <span class="clock">{{ time() }}</span>
        <div class="topbar-profile">
          <div class="topbar-avatar" [style.background]="avatarColors[auth.currentUser()?.avatarIndex ?? 0]">{{ auth.currentUser()?.fullName?.charAt(0) }}</div>
          <div><div class="topbar-name">{{ auth.currentUser()?.fullName }}</div><div class="topbar-mssv">MSSV: {{ auth.currentUser()?.mssv }}</div></div>
        </div>
      </div>
    </header>
    <div class="page-wrap"><router-outlet /></div>
  </main>
</div>`,
  styles: [`
    *{box-sizing:border-box;margin:0;padding:0}
    .shell{display:flex;height:100vh;overflow:hidden;background:#F5F6FF;font-family:'Be Vietnam Pro',system-ui,sans-serif}
    .sidebar{width:240px;min-width:240px;background:#fff;border-right:1px solid #E8EAF6;display:flex;flex-direction:column;box-shadow:2px 0 16px rgba(79,70,229,.07)}
    .sidebar-brand{display:flex;align-items:center;gap:12px;padding:20px 18px 16px;border-bottom:1px solid #F0F0FF}
    .brand-icon{width:40px;height:40px;border-radius:10px;background:#4F46E5;display:grid;place-items:center;color:#fff;flex-shrink:0}
    .brand-name{font-size:12px;font-weight:800;color:#1a1a2e;letter-spacing:.8px;display:block}
    .brand-sub{font-size:10px;color:#4F46E5;font-weight:600;letter-spacing:.4px;display:block;margin-top:1px}
    .sidebar-nav{flex:1;padding:14px 10px;display:flex;flex-direction:column;gap:3px}
    .nav-item{display:flex;align-items:center;gap:11px;padding:10px 13px;border-radius:10px;color:#6B7280;text-decoration:none;font-size:13.5px;font-weight:500;transition:all .15s;cursor:pointer}
    .nav-item:hover{background:#F0F0FF;color:#4F46E5}
    .nav-item.active{background:#4F46E5;color:#fff;font-weight:600}
    .nav-item.active svg{stroke:#fff}
    .sidebar-user{padding:14px 14px 18px;border-top:1px solid #F0F0FF;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .user-avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:14px;flex-shrink:0}
    .user-info{flex:1;min-width:0}
    .user-name{font-size:12.5px;font-weight:600;color:#1a1a2e;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .user-mssv{font-size:11px;color:#9CA3AF;display:block}
    .logout-btn{display:flex;align-items:center;gap:6px;width:100%;background:none;border:none;cursor:pointer;color:#EF4444;font-size:12.5px;font-weight:500;padding:6px 2px 0;margin-top:2px}
    .logout-btn:hover{color:#B91C1C}
    .topbar{height:54px;background:#fff;border-bottom:1px solid #E8EAF6;display:flex;align-items:center;justify-content:space-between;padding:0 28px;flex-shrink:0}
    .topbar-left{display:flex;align-items:center;gap:8px;font-size:13px}
    .breadcrumb-system{color:#4F46E5;font-weight:600}
    .breadcrumb-sep{color:#D1D5DB}
    .breadcrumb-sem{color:#6B7280}
    .topbar-right{display:flex;align-items:center;gap:14px}
    .clock{font-size:12.5px;color:#9CA3AF;font-variant-numeric:tabular-nums}
    .topbar-profile{display:flex;align-items:center;gap:10px}
    .topbar-avatar{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px}
    .topbar-name{font-size:13px;font-weight:600;color:#1a1a2e;line-height:1.3}
    .topbar-mssv{font-size:11px;color:#9CA3AF}
    .main-content{flex:1;display:flex;flex-direction:column;overflow:hidden}
    .page-wrap{flex:1;overflow-y:auto;padding:28px}
  `]
})
export class ShellComponent implements OnInit {
  auth    = inject(AuthService);
  semSvc  = inject(SemesterService);
  catSvc  = inject(CategoryService);
  time    = signal('');
  avatarColors = ['#4F46E5','#7C3AED','#0EA5E9','#059669','#D97706','#DC2626'];

  ngOnInit() {
    this.semSvc.loadCurrent().subscribe();
    this.semSvc.loadAll().subscribe();
    this.catSvc.loadAll().subscribe();
    this.tick();
    setInterval(() => this.tick(), 1000);
  }
  tick() { this.time.set(new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})); }
}
