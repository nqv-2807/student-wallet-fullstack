import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { SemesterService } from '../../core/services/semester.service';
import { CategoryService } from '../../core/services/category.service';
import { AuthService } from '../../core/services/auth.service';
import { SemesterSummary, Transaction, CategoryBreakdownItem, Semester } from '../../core/models';
import { VndPipe } from '../../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, VndPipe],
  template: `
<div class="dashboard">
  <!-- Header -->
  <div class="page-header">
    <div>
      <h1 class="welcome">Chào mừng quay lại, {{ auth.currentUser()?.fullName }}! ✨</h1>
      <p class="sub">Mã SV: <strong>{{ auth.currentUser()?.mssv }}</strong> · {{ auth.currentUser()?.faculty }} · Cập nhật lúc {{ now }}</p>
    </div>
    <div class="header-actions">
      <select class="sem-select" (change)="onSemChange($event)">
        <option *ngFor="let s of semSvc.semesters()" [value]="s.id" [selected]="s.id === selectedSemId()">{{ s.name }}</option>
      </select>
      <button class="btn-primary" (click)="openModal()">+ Giao dịch mới</button>
    </div>
  </div>

  <!-- Stat Cards -->
  <div class="stat-cards" *ngIf="summary()">
    <div class="stat-card">
      <div class="stat-icon blue"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></div>
      <div class="stat-label">SỐ DƯ HIỆN TẠI</div>
      <div class="stat-value">{{ summary()!.balance | vnd }}</div>
      <div class="stat-hint">Số dư tính trên giao dịch kỳ này</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon green"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></div>
      <div class="stat-label">TỔNG THU HỌC KỲ</div>
      <div class="stat-value green-text">{{ summary()!.totalIncome | vnd }}</div>
      <div class="stat-hint green-text" *ngIf="summary()!.incomeChangePercent != null">
        ↗ {{ summary()!.incomeChangePercent! > 0 ? '+' : '' }}{{ summary()!.incomeChangePercent }}% so với học kỳ trước
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon red"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg></div>
      <div class="stat-label">TỔNG CHI HỌC KỲ</div>
      <div class="stat-value red-text">{{ summary()!.totalExpense | vnd }}</div>
      <div class="stat-hint">Đã chi <strong>{{ summary()!.usedPercent }}%</strong> NS để ra</div>
    </div>
  </div>

  <!-- Charts + Recent -->
  <div class="bottom-grid">
    <!-- Donut chart / category breakdown -->
    <div class="card chart-card">
      <div class="card-head">
        <span class="card-title">Cơ cấu chi học tập &amp; sinh hoạt</span>
        <span class="card-badge">TỶ LỆ %</span>
      </div>
      <div class="donut-wrap">
        <svg viewBox="0 0 180 180" class="donut-svg">
          <circle cx="90" cy="90" r="70" fill="none" stroke="#F0F0FF" stroke-width="22"/>
          <ng-container *ngFor="let seg of donutSegments()">
            <circle cx="90" cy="90" r="70" fill="none"
              [attr.stroke]="seg.color"
              stroke-width="22"
              [attr.stroke-dasharray]="seg.dash"
              [attr.stroke-dashoffset]="seg.offset"
              transform="rotate(-90 90 90)" />
          </ng-container>
        </svg>
        <div class="donut-center">
          <div class="donut-pct">{{ summary()?.usedPercent ?? 0 }}%</div>
          <div class="donut-lbl">HẠN MỨC<br>Học kỳ này</div>
        </div>
      </div>
      <div class="cat-list">
        <div class="cat-row" *ngFor="let c of breakdown()">
          <span class="cat-dot" [style.background]="c.categoryColor"></span>
          <span class="cat-name">{{ c.categoryName }}</span>
          <div class="cat-bar-wrap"><div class="cat-bar" [style.width.%]="c.percent" [style.background]="c.categoryColor"></div></div>
          <span class="cat-amt">{{ c.amount | vnd }}</span>
        </div>
      </div>
    </div>

    <!-- Recent transactions -->
    <div class="card recent-card">
      <div class="card-head">
        <span class="card-title">Giao dịch gần đây</span>
        <a routerLink="/transactions" class="card-link">Tất cả sổ chi tiêu →</a>
      </div>
      <div class="tx-list">
        <div class="tx-row" *ngFor="let tx of recent()">
          <div class="tx-icon" [class.tx-income]="tx.transactionType==='THU'" [class.tx-expense]="tx.transactionType==='CHI'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <ng-container *ngIf="tx.transactionType==='THU'"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></ng-container>
              <ng-container *ngIf="tx.transactionType==='CHI'"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></ng-container>
            </svg>
          </div>
          <div class="tx-info">
            <div class="tx-title">{{ tx.title }}</div>
            <div class="tx-meta">{{ formatDate(tx.transactionDate) }} · <span class="tx-cat" [style.color]="tx.categoryColor">{{ tx.categoryName }}</span></div>
          </div>
          <div class="tx-right">
            <div class="tx-amount" [class.income]="tx.transactionType==='THU'" [class.expense]="tx.transactionType==='CHI'">{{ tx.signedAmount }}</div>
            <div class="tx-status" [class.done]="tx.status==='COMPLETED'" [class.pending]="tx.status==='PENDING'">{{ tx.statusLabel }}</div>
          </div>
        </div>
        <div class="tx-empty" *ngIf="recent().length === 0">Chưa có giao dịch nào trong học kỳ này</div>
      </div>
      <div class="tip-box">
        <span class="tip-dot">💡</span>
        <span>Mẹo sinh viên: Sử dụng tính năng <a routerLink="/budget">Ngân sách học kỳ</a> để đặt kế hoạch giới hạn chi tiêu cho học tập.</span>
      </div>
    </div>
  </div>
</div>

<!-- Modal thêm giao dịch -->
<div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <h3>Thêm giao dịch mới</h3>
      <button class="modal-close" (click)="closeModal()">✕</button>
    </div>

    <div class="type-toggle">
      <button [class.active-chi]="form.transactionType==='CHI'" (click)="form.transactionType='CHI'">Khoản Chi (−)</button>
      <button [class.active-thu]="form.transactionType==='THU'" (click)="form.transactionType='THU'">Khoản Thu (+)</button>
    </div>

    <div class="form-grid">
      <div class="fg full">
        <label>Nội dung hoạt động / chi tiêu *</label>
        <input [(ngModel)]="form.title" placeholder="VD: Giáo trình Thiết kế UI, Đóng học phí đợt 1..." />
      </div>
      <div class="fg">
        <label>Số tiền (VND) *</label>
        <input type="number" [(ngModel)]="form.amount" placeholder="450000" min="1" />
      </div>
      <div class="fg">
        <label>Danh mục phân bổ</label>
        <select [(ngModel)]="form.categoryId">
          <option [value]="c.id" *ngFor="let c of filteredCategories()">{{ c.name }}</option>
        </select>
      </div>
      <div class="fg">
        <label>Ghi vào học kỳ</label>
        <select [(ngModel)]="form.semesterId">
          <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
        </select>
      </div>
      <div class="fg">
        <label>Ngày phát sinh giao dịch</label>
        <input type="datetime-local" [(ngModel)]="form.transactionDate" />
      </div>
      <div class="fg full">
        <label>Ghi chú chi tiết thêm</label>
        <input [(ngModel)]="form.note" placeholder="Sách thầu lại, hoặc lý do mua dụng học tập..." />
      </div>
      <div class="fg full">
        <label>Trạng thái duyệt số</label>
        <div class="radio-group">
          <label class="radio"><input type="radio" [(ngModel)]="form.status" value="COMPLETED"> Đã hoàn thành thanh toán</label>
          <label class="radio"><input type="radio" [(ngModel)]="form.status" value="PENDING"> Đang xử lý / Chờ chuyển</label>
        </div>
      </div>
    </div>

    <div class="modal-actions">
      <button class="btn-cancel" (click)="closeModal()">Bỏ qua</button>
      <button class="btn-submit" (click)="submitTx()" [disabled]="saving()">
        <span *ngIf="!saving()">Ghi chép</span>
        <span *ngIf="saving()">Đang lưu...</span>
      </button>
    </div>
  </div>
</div>`,
  styles: [`
    .dashboard{max-width:1200px}
    .page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}
    .welcome{font-size:24px;font-weight:800;color:#1a1a2e}
    .sub{font-size:13px;color:#6B7280;margin-top:4px}
    .header-actions{display:flex;gap:12px;align-items:center}
    .sem-select{padding:8px 14px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:13.5px;background:#fff;cursor:pointer;outline:none}
    .sem-select:focus{border-color:#4F46E5}
    .btn-primary{padding:9px 18px;background:#4F46E5;color:#fff;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;transition:all .15s}
    .btn-primary:hover{background:#4338CA;transform:translateY(-1px);box-shadow:0 4px 12px rgba(79,70,229,.3)}
    /* Stat cards */
    .stat-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px}
    .stat-card{background:#fff;border-radius:14px;padding:22px 22px 18px;border:1px solid #E8EAF6;position:relative;overflow:hidden}
    .stat-icon{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;position:absolute;right:18px;top:18px}
    .stat-icon.blue{background:#EEF2FF;color:#4F46E5}
    .stat-icon.green{background:#ECFDF5;color:#059669}
    .stat-icon.red{background:#FEF2F2;color:#EF4444}
    .stat-label{font-size:11px;font-weight:700;color:#9CA3AF;letter-spacing:.8px;margin-bottom:8px}
    .stat-value{font-size:26px;font-weight:800;color:#1a1a2e;margin-bottom:8px}
    .stat-value.green-text{color:#059669}
    .stat-value.red-text{color:#EF4444}
    .stat-hint{font-size:12.5px;color:#9CA3AF}
    .stat-hint.green-text{color:#059669}
    /* Bottom grid */
    .bottom-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .card{background:#fff;border-radius:14px;border:1px solid #E8EAF6;padding:20px}
    .card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
    .card-title{font-size:14.5px;font-weight:700;color:#1a1a2e}
    .card-badge{background:#EEF2FF;color:#4F46E5;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px}
    .card-link{font-size:13px;color:#4F46E5;text-decoration:none;font-weight:600}
    .card-link:hover{text-decoration:underline}
    /* Donut */
    .donut-wrap{position:relative;width:160px;height:160px;margin:0 auto 20px}
    .donut-svg{width:100%;height:100%}
    .donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
    .donut-pct{font-size:22px;font-weight:800;color:#1a1a2e}
    .donut-lbl{font-size:10px;color:#9CA3AF;text-align:center;font-weight:600;line-height:1.4}
    .cat-list{display:flex;flex-direction:column;gap:10px}
    .cat-row{display:flex;align-items:center;gap:8px;font-size:13px}
    .cat-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
    .cat-name{width:90px;color:#374151;font-weight:500}
    .cat-bar-wrap{flex:1;height:6px;background:#F3F4F6;border-radius:3px;overflow:hidden}
    .cat-bar{height:100%;border-radius:3px;transition:width .5s}
    .cat-amt{font-size:12.5px;font-weight:600;color:#374151;white-space:nowrap;min-width:90px;text-align:right}
    /* Recent tx */
    .tx-list{display:flex;flex-direction:column;gap:2px;margin-bottom:12px}
    .tx-row{display:flex;align-items:center;gap:12px;padding:10px 8px;border-radius:10px;transition:background .12s}
    .tx-row:hover{background:#F9FAFB}
    .tx-icon{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;flex-shrink:0}
    .tx-income{background:#ECFDF5;color:#059669}
    .tx-expense{background:#FEF2F2;color:#EF4444}
    .tx-info{flex:1;min-width:0}
    .tx-title{font-size:13.5px;font-weight:600;color:#1a1a2e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .tx-meta{font-size:11.5px;color:#9CA3AF;margin-top:2px}
    .tx-cat{font-weight:600}
    .tx-right{text-align:right;flex-shrink:0}
    .tx-amount{font-size:13.5px;font-weight:700}
    .tx-amount.income{color:#059669}
    .tx-amount.expense{color:#EF4444}
    .tx-status{font-size:11px;margin-top:2px}
    .tx-status.done{color:#059669}
    .tx-status.pending{color:#D97706}
    .tx-empty{text-align:center;color:#9CA3AF;font-size:13px;padding:24px 0}
    .tip-box{display:flex;align-items:flex-start;gap:8px;background:#EEF2FF;border-radius:10px;padding:10px 14px;font-size:12.5px;color:#4F46E5;margin-top:4px}
    .tip-box a{color:#4F46E5;font-weight:700}
    /* Modal */
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:1000;animation:fadeIn .18s}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    .modal{background:#fff;border-radius:16px;width:520px;max-width:95vw;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.2)}
    .modal-head{display:flex;justify-content:space-between;align-items:center;padding:20px 24px 0}
    .modal-head h3{font-size:17px;font-weight:800;color:#1a1a2e}
    .modal-close{background:none;border:none;font-size:18px;cursor:pointer;color:#9CA3AF;padding:4px}
    .modal-close:hover{color:#1a1a2e}
    .type-toggle{display:flex;gap:8px;padding:16px 24px 8px}
    .type-toggle button{flex:1;padding:9px;border-radius:8px;border:1.5px solid #E5E7EB;font-size:13.5px;font-weight:600;cursor:pointer;background:#fff;color:#6B7280;transition:all .15s}
    .type-toggle button.active-chi{background:#FEF2F2;border-color:#EF4444;color:#EF4444}
    .type-toggle button.active-thu{background:#ECFDF5;border-color:#059669;color:#059669}
    .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:8px 24px 0}
    .fg{display:flex;flex-direction:column;gap:5px}
    .fg.full{grid-column:span 2}
    .fg label{font-size:12.5px;font-weight:600;color:#374151}
    .fg input,.fg select{padding:9px 12px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13.5px;outline:none;width:100%;transition:border .15s}
    .fg input:focus,.fg select:focus{border-color:#4F46E5;box-shadow:0 0 0 3px rgba(79,70,229,.08)}
    .radio-group{display:flex;gap:20px}
    .radio{display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer}
    .modal-actions{display:flex;justify-content:flex-end;gap:10px;padding:20px 24px}
    .btn-cancel{padding:9px 20px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13.5px;cursor:pointer;background:#fff;color:#6B7280;font-weight:600}
    .btn-cancel:hover{border-color:#9CA3AF}
    .btn-submit{padding:9px 24px;background:#4F46E5;color:#fff;border:none;border-radius:8px;font-size:13.5px;font-weight:700;cursor:pointer;transition:all .15s}
    .btn-submit:hover:not(:disabled){background:#4338CA}
    .btn-submit:disabled{opacity:.6;cursor:not-allowed}
  `]
})
export class DashboardComponent implements OnInit {
  auth     = inject(AuthService);
  semSvc   = inject(SemesterService);
  catSvc   = inject(CategoryService);
  private txSvc  = inject(TransactionService);

  summary      = signal<SemesterSummary | null>(null);
  recent       = signal<Transaction[]>([]);
  breakdown    = signal<CategoryBreakdownItem[]>([]);
  donutSegments = signal<any[]>([]);
  selectedSemId = signal<number>(0);
  showModal    = signal(false);
  saving       = signal(false);
  now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  form = {
    title: '', note: '', amount: null as number | null,
    transactionType: 'CHI' as 'THU' | 'CHI',
    categoryId: 0, semesterId: 0,
    transactionDate: new Date().toISOString().slice(0, 16),
    status: 'COMPLETED' as 'COMPLETED' | 'PENDING'
  };

  filteredCategories() {
    return this.catSvc.getForType(this.form.transactionType);
  }

  ngOnInit() {
    this.semSvc.loadCurrent().subscribe(res => {
      const sem = res.data;
      this.selectedSemId.set(sem.id);
      this.form.semesterId = sem.id;
      this.loadData(sem.id);
    });
  }

  loadData(semId: number) {
    this.txSvc.getSummary(semId).subscribe(r => this.summary.set(r.data));
    this.txSvc.getRecent(semId, 5).subscribe(r => this.recent.set(r.data));
    this.txSvc.getCategoryBreakdown(semId).subscribe(r => {
      this.breakdown.set(r.data);
      this.buildDonut(r.data);
    });
  }

  buildDonut(items: CategoryBreakdownItem[]) {
    const circ = 2 * Math.PI * 70; // circumference
    let offset = 0;
    const segs = items.map(item => {
      const dash = (item.percent / 100) * circ;
      const seg = { color: item.categoryColor, dash: `${dash} ${circ}`, offset: -offset };
      offset += dash;
      return seg;
    });
    this.donutSegments.set(segs);
  }

  onSemChange(e: Event) {
    const id = +(e.target as HTMLSelectElement).value;
    this.selectedSemId.set(id);
    this.form.semesterId = id;
    this.loadData(id);
  }

  openModal() { this.showModal.set(true); }
  closeModal() { this.showModal.set(false); }

  submitTx() {
    if (!this.form.title || !this.form.amount || !this.form.categoryId) return;
    this.saving.set(true);
    const cats = this.filteredCategories();
    const catId = this.form.categoryId || (cats[0]?.id ?? 0);
    this.txSvc.create({
      title: this.form.title, note: this.form.note,
      amount: this.form.amount!,
      transactionType: this.form.transactionType,
      categoryId: catId,
      semesterId: this.form.semesterId || this.selectedSemId(),
      transactionDate: new Date(this.form.transactionDate).toISOString(),
      status: this.form.status
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadData(this.selectedSemId());
        this.form = { title:'', note:'', amount:null, transactionType:'CHI', categoryId:0, semesterId:this.selectedSemId(), transactionDate: new Date().toISOString().slice(0,16), status:'COMPLETED' };
      },
      error: () => this.saving.set(false)
    });
  }

  formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' });
  }
}
