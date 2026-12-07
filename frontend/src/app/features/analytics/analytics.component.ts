import { Component, OnInit, inject, signal, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { SemesterService } from '../../core/services/semester.service';
import { SemesterSummary, MonthlyStatItem, CategoryBreakdownItem } from '../../core/models';
import { VndPipe } from '../../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, VndPipe],
  template: `
<div class="analytics-page">
  <div class="page-header">
    <div>
      <h1 class="page-title">Phân tích &amp; Báo cáo học kỳ 📊</h1>
      <p class="page-sub">Bảng xu hướng tài chính sinh viên, chi tiết các cấu trúc chi tiêu học tập và trợ cấp gia đình.</p>
    </div>
    <select class="sem-select" (change)="onSemChange($event)">
      <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
    </select>
  </div>

  <!-- Summary cards -->
  <div class="stat-row" *ngIf="summary()">
    <div class="stat-card">
      <div class="stat-label">TỔNG THU NHẬP</div>
      <div class="stat-val">{{ summary()!.totalIncome | vnd }}</div>
      <div class="stat-sub green" *ngIf="summary()!.incomeChangePercent != null">↗ +{{ summary()!.incomeChangePercent }}% so với kỳ trước</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">TỔNG SỐ TIỀN CHI RA</div>
      <div class="stat-val">{{ summary()!.totalExpense | vnd }}</div>
      <div class="stat-sub red" *ngIf="summary()!.expenseChangePercent != null">↗ +{{ summary()!.expenseChangePercent }}% so với cùng kỳ năm ngoái</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">SỐ DƯ CÒN LẠI</div>
      <div class="stat-val blue">{{ summary()!.balance | vnd }}</div>
      <div class="stat-sub">Đã chi <strong>{{ summary()!.usedPercent }}%</strong> tổng nguồn thu nhận được.</div>
    </div>
  </div>

  <!-- Charts row -->
  <div class="charts-row">
    <!-- Bar chart -->
    <div class="chart-card">
      <div class="card-head">
        <div>
          <div class="chart-title">Biểu đồ đổi lưu Thu &amp; Chi hàng tháng</div>
          <div class="chart-sub">Lưu trữ hoạt động của kỳ {{ selectedSemName() }}</div>
        </div>
        <div class="chart-tabs">
          <button [class.active]="chartMode()==='trend'" (click)="chartMode.set('trend')">Xu hướng</button>
          <button [class.active]="chartMode()==='category'" (click)="chartMode.set('category')">Hạng mục</button>
        </div>
      </div>
      <div class="bar-chart-wrap" *ngIf="chartMode()==='trend'">
        <div class="bar-chart">
          <div class="bar-group" *ngFor="let m of monthlyStats()">
            <div class="bars">
              <div class="bar income-bar" [style.height.px]="barH(m.income)" title="{{ m.income | vnd }}"></div>
              <div class="bar expense-bar" [style.height.px]="barH(m.expense)" title="{{ m.expense | vnd }}"></div>
            </div>
            <div class="bar-label">{{ m.month }}</div>
          </div>
          <div class="bar-empty" *ngIf="monthlyStats().length === 0">Chưa có dữ liệu</div>
        </div>
        <div class="bar-legend">
          <span class="leg income-leg">● Khoản Thu nhập (+)</span>
          <span class="leg expense-leg">● Chi tiêu phát sinh (−)</span>
        </div>
      </div>
      <div class="cat-chart-wrap" *ngIf="chartMode()==='category'">
        <div class="cat-bar-row" *ngFor="let c of breakdown()">
          <div class="cat-label">{{ c.categoryName }}</div>
          <div class="cat-progress-wrap">
            <div class="cat-progress" [style.width.%]="c.percent" [style.background]="c.categoryColor"></div>
          </div>
          <div class="cat-pct">{{ c.percent }}%</div>
          <div class="cat-amount">{{ c.amount | vnd }}</div>
        </div>
        <div class="bar-empty" *ngIf="breakdown().length === 0">Chưa có dữ liệu</div>
      </div>
      <p class="chart-note">* Dự toán thu chi đang dựa trên dữ liệu nhật ký học kỳ được ghi chép.</p>
    </div>

    <!-- Category breakdown -->
    <div class="chart-card small">
      <div class="card-head"><div class="chart-title">Phân tích danh mục chi tiêu</div></div>
      <div class="cat-list">
        <div class="cat-row" *ngFor="let c of breakdown()">
          <span class="cat-dot" [style.background]="c.categoryColor"></span>
          <div class="cat-info">
            <div class="cat-name">{{ c.categoryName }}</div>
            <div class="cat-sub">Chi tiêu học tập</div>
          </div>
          <div class="cat-right">
            <div class="cat-amt">{{ c.amount | vnd }}</div>
            <div class="cat-pct-label" [style.color]="c.categoryColor">{{ c.percent }}% tổng chi</div>
          </div>
        </div>
        <div class="bar-empty" *ngIf="breakdown().length === 0">Chưa có dữ liệu</div>
      </div>

      <!-- Health tip -->
      <div class="health-tip" *ngIf="breakdown().length > 0">
        <div class="tip-title">💡 Chỉ số sức khỏe ví sinh viên</div>
        <div class="tip-body">
          Kỳ này bạn phân bổ nguồn lực tốt nhất cho "<strong>{{ topCategory() }}</strong>". Hãy giữ vững nhịp chi tiêu và theo dõi hạn mức từng danh mục.
        </div>
      </div>
    </div>
  </div>
</div>`,
  styles: [`
    .analytics-page{max-width:1200px}
    .page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px}
    .page-title{font-size:22px;font-weight:800;color:#1a1a2e}
    .page-sub{font-size:13px;color:#6B7280;margin-top:4px}
    .sem-select{padding:8px 14px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:13.5px;background:#fff;cursor:pointer;outline:none}
    .stat-row{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px}
    .stat-card{background:#fff;border-radius:14px;border:1px solid #E8EAF6;padding:22px}
    .stat-label{font-size:11px;font-weight:700;color:#9CA3AF;letter-spacing:.8px;margin-bottom:8px}
    .stat-val{font-size:26px;font-weight:800;color:#1a1a2e;margin-bottom:6px}
    .stat-val.blue{color:#4F46E5}
    .stat-sub{font-size:12.5px;color:#9CA3AF}
    .stat-sub.green{color:#059669}
    .stat-sub.red{color:#EF4444}
    .charts-row{display:grid;grid-template-columns:1.5fr 1fr;gap:16px}
    .chart-card{background:#fff;border-radius:14px;border:1px solid #E8EAF6;padding:22px}
    .card-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px}
    .chart-title{font-size:14.5px;font-weight:700;color:#1a1a2e}
    .chart-sub{font-size:12px;color:#9CA3AF;margin-top:3px}
    .chart-tabs{display:flex;gap:4px}
    .chart-tabs button{padding:5px 12px;border-radius:8px;border:1.5px solid #E5E7EB;font-size:12.5px;font-weight:600;cursor:pointer;background:#fff;color:#6B7280}
    .chart-tabs button.active{background:#4F46E5;color:#fff;border-color:#4F46E5}
    /* Bar chart */
    .bar-chart-wrap{min-height:200px}
    .bar-chart{display:flex;align-items:flex-end;gap:16px;height:180px;padding:0 8px;margin-bottom:12px}
    .bar-group{display:flex;flex-direction:column;align-items:center;gap:6px;flex:1}
    .bars{display:flex;align-items:flex-end;gap:4px;height:160px}
    .bar{width:18px;border-radius:4px 4px 0 0;transition:height .4s;min-height:4px}
    .income-bar{background:#059669}
    .expense-bar{background:#4F46E5}
    .bar-label{font-size:11px;color:#9CA3AF;white-space:nowrap}
    .bar-legend{display:flex;gap:20px;justify-content:center;margin-top:4px}
    .leg{font-size:12.5px;font-weight:500;color:#6B7280}
    .income-leg{color:#059669}
    .expense-leg{color:#4F46E5}
    .bar-empty{text-align:center;color:#9CA3AF;font-size:13px;padding:40px;flex:1}
    /* Cat chart */
    .cat-chart-wrap{display:flex;flex-direction:column;gap:12px;min-height:200px}
    .cat-bar-row{display:flex;align-items:center;gap:10px;font-size:13px}
    .cat-label{width:100px;font-weight:500;color:#374151;font-size:12.5px}
    .cat-progress-wrap{flex:1;height:8px;background:#F3F4F6;border-radius:4px;overflow:hidden}
    .cat-progress{height:100%;border-radius:4px;transition:width .5s}
    .cat-pct{width:36px;text-align:right;font-size:12px;color:#6B7280}
    .cat-amount{width:100px;text-align:right;font-size:12.5px;font-weight:600;color:#374151}
    .chart-note{font-size:11.5px;color:#9CA3AF;margin-top:16px;font-style:italic}
    /* Category list (small card) */
    .cat-list{display:flex;flex-direction:column;gap:12px;margin-bottom:16px}
    .cat-row{display:flex;align-items:center;gap:10px}
    .cat-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
    .cat-info{flex:1}
    .cat-name{font-size:13.5px;font-weight:600;color:#1a1a2e}
    .cat-sub{font-size:11px;color:#9CA3AF}
    .cat-right{text-align:right}
    .cat-amt{font-size:13.5px;font-weight:700;color:#1a1a2e}
    .cat-pct-label{font-size:11.5px;font-weight:600;margin-top:1px}
    .health-tip{background:#EEF2FF;border-radius:10px;padding:14px;margin-top:4px}
    .tip-title{font-size:13px;font-weight:700;color:#4F46E5;margin-bottom:6px}
    .tip-body{font-size:12.5px;color:#4F46E5;line-height:1.6}
  `]
})
export class AnalyticsComponent implements OnInit {
  semSvc   = inject(SemesterService);
  private txSvc = inject(TransactionService);

  summary      = signal<SemesterSummary | null>(null);
  monthlyStats = signal<MonthlyStatItem[]>([]);
  breakdown    = signal<CategoryBreakdownItem[]>([]);
  chartMode    = signal<'trend' | 'category'>('trend');
  selectedSemId  = signal(0);
  selectedSemName = signal('');

  maxVal = 0;

  ngOnInit() {
    this.semSvc.loadAll().subscribe();
    this.semSvc.loadCurrent().subscribe(r => {
      this.selectedSemId.set(r.data.id);
      this.selectedSemName.set(r.data.name);
      this.loadAll(r.data.id);
    });
  }

  loadAll(semId: number) {
    this.txSvc.getSummary(semId).subscribe(r => this.summary.set(r.data));
    this.txSvc.getMonthlyStats(semId).subscribe(r => {
      this.monthlyStats.set(r.data);
      const vals = r.data.flatMap(m => [m.income, m.expense]);
      this.maxVal = Math.max(...vals, 1);
    });
    this.txSvc.getCategoryBreakdown(semId).subscribe(r => this.breakdown.set(r.data));
  }

  onSemChange(e: Event) {
    const id = +(e.target as HTMLSelectElement).value;
    const sem = this.semSvc.semesters().find(s => s.id === id);
    this.selectedSemId.set(id);
    this.selectedSemName.set(sem?.name ?? '');
    this.loadAll(id);
  }

  barH(val: number): number { return Math.max((val / this.maxVal) * 140, 4); }

  topCategory(): string {
    return this.breakdown()[0]?.categoryName ?? '';
  }
}
