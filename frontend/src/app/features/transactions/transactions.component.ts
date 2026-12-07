import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { SemesterService } from '../../core/services/semester.service';
import { CategoryService } from '../../core/services/category.service';
import { Transaction, PageResponse } from '../../core/models';
import { VndPipe } from '../../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, VndPipe],
  template: `
<div class="tx-page">
  <div class="page-header">
    <div>
      <h1 class="page-title">Sổ tay Giao dịch chi tiêu</h1>
      <p class="page-sub">Ghi nhận và minh bạch hóa các khoản thu học bổng, trợ cấp gia đình cũng như học phí, tài liệu.</p>
    </div>
    <div class="header-actions">
      <button class="btn-export" (click)="exportExcel()">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        Xuất Excel (CSV)
      </button>
      <button class="btn-primary" (click)="openModal()">+ Thêm giao dịch</button>
    </div>
  </div>

  <!-- Filters -->
  <div class="filter-bar">
    <div class="search-wrap">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input [(ngModel)]="filters.keyword" (ngModelChange)="onFilterChange()" placeholder="Nhập tên giao trình, ăn trưa..." />
    </div>
    <select [(ngModel)]="filters.type" (ngModelChange)="onFilterChange()">
      <option value="">Tất cả loại hình (Thu / Chi)</option>
      <option value="THU">Khoản Thu (+)</option>
      <option value="CHI">Khoản Chi (−)</option>
    </select>
    <select [(ngModel)]="filters.semesterId" (ngModelChange)="onFilterChange()">
      <option value="">Tất cả học kỳ</option>
      <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
    </select>
    <select [(ngModel)]="filters.categoryId" (ngModelChange)="onFilterChange()">
      <option value="">Tất cả danh mục tiền</option>
      <option [value]="c.id" *ngFor="let c of catSvc.categories()">{{ c.name }}</option>
    </select>
    <select [(ngModel)]="filters.status" (ngModelChange)="onFilterChange()">
      <option value="">Tất cả trạng thái duyệt</option>
      <option value="COMPLETED">Hoàn thành</option>
      <option value="PENDING">Đang xử lý</option>
    </select>
  </div>

  <!-- Table -->
  <div class="table-card">
    <table class="tx-table">
      <thead>
        <tr>
          <th>GIAO DỊCH / NỘI DUNG</th>
          <th>DANH MỤC / HỌC KỲ</th>
          <th>THỜI GIAN</th>
          <th>TRẠNG THÁI</th>
          <th>SỐ TIỀN (VND)</th>
          <th>THAO TÁC</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let tx of transactions()" class="tx-tr">
          <td>
            <div class="tx-title-cell">
              <div class="tx-icon" [class.income]="tx.transactionType==='THU'" [class.expense]="tx.transactionType==='CHI'">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <ng-container *ngIf="tx.transactionType==='THU'"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></ng-container>
                  <ng-container *ngIf="tx.transactionType==='CHI'"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></ng-container>
                </svg>
              </div>
              <div>
                <div class="t-name">{{ tx.title }}</div>
                <div class="t-note" *ngIf="tx.note">Note: {{ tx.note }}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="cat-chip" [style.color]="tx.categoryColor" [style.background]="tx.categoryColor + '1A'">{{ tx.categoryName }}</span>
            <div class="t-sem">{{ tx.semesterName }}</div>
          </td>
          <td class="t-date">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            {{ formatDate(tx.transactionDate) }}
          </td>
          <td>
            <span class="status-chip" [class.done]="tx.status==='COMPLETED'" [class.pending]="tx.status==='PENDING'">
              {{ tx.statusLabel }}
            </span>
          </td>
          <td class="amount-cell" [class.income]="tx.transactionType==='THU'" [class.expense]="tx.transactionType==='CHI'">
            {{ tx.signedAmount }}
          </td>
          <td class="actions-cell">
            <button class="act-btn" (click)="editTx(tx)" title="Sửa">✏️</button>
            <button class="act-btn del" (click)="deleteTx(tx.id)" title="Xóa">🗑️</button>
          </td>
        </tr>
        <tr *ngIf="transactions().length === 0">
          <td colspan="6" class="empty-row">Không có giao dịch nào phù hợp với bộ lọc</td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div class="pagination" *ngIf="page()">
      <span class="page-info">Hiển thị {{ transactions().length }} / {{ page()!.totalElements }} giao dịch</span>
      <div class="page-btns">
        <button [disabled]="page()!.first" (click)="goPage(currentPage() - 1)">‹</button>
        <button *ngFor="let p of pageNumbers()" [class.current]="p === currentPage()" (click)="goPage(p)">{{ p + 1 }}</button>
        <button [disabled]="page()!.last" (click)="goPage(currentPage() + 1)">›</button>
      </div>
    </div>
  </div>
</div>

<!-- Modal thêm/sửa giao dịch -->
<div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <h3>{{ editingId() ? 'Sửa giao dịch' : 'Thêm giao dịch mới' }}</h3>
      <button class="modal-close" (click)="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div class="type-toggle">
        <button [class.active-chi]="form.transactionType==='CHI'" (click)="form.transactionType='CHI';resetCat()">Khoản Chi (−)</button>
        <button [class.active-thu]="form.transactionType==='THU'" (click)="form.transactionType='THU';resetCat()">Khoản Thu (+)</button>
      </div>
      <div class="form-grid">
        <div class="fg full"><label>Nội dung *</label><input [(ngModel)]="form.title" placeholder="VD: Giáo trình Thiết kế UI..." /></div>
        <div class="fg"><label>Số tiền (VND) *</label><input type="number" [(ngModel)]="form.amount" min="1" /></div>
        <div class="fg"><label>Danh mục</label>
          <select [(ngModel)]="form.categoryId">
            <option [value]="c.id" *ngFor="let c of filteredCats()">{{ c.name }}</option>
          </select>
        </div>
        <div class="fg"><label>Học kỳ</label>
          <select [(ngModel)]="form.semesterId">
            <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
          </select>
        </div>
        <div class="fg"><label>Ngày phát sinh</label><input type="datetime-local" [(ngModel)]="form.transactionDate" /></div>
        <div class="fg full"><label>Ghi chú</label><input [(ngModel)]="form.note" /></div>
        <div class="fg full"><label>Trạng thái</label>
          <div class="radio-group">
            <label class="radio"><input type="radio" [(ngModel)]="form.status" value="COMPLETED"> Đã hoàn thành</label>
            <label class="radio"><input type="radio" [(ngModel)]="form.status" value="PENDING"> Đang xử lý</label>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn-cancel" (click)="closeModal()">Bỏ qua</button>
      <button class="btn-submit" (click)="submitTx()" [disabled]="saving()">{{ saving() ? 'Đang lưu...' : 'Ghi chép' }}</button>
    </div>
  </div>
</div>`,
  styles: [`
    .tx-page{max-width:1200px}
    .page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px}
    .page-title{font-size:22px;font-weight:800;color:#1a1a2e}
    .page-sub{font-size:13px;color:#6B7280;margin-top:4px;max-width:600px}
    .header-actions{display:flex;gap:10px}
    .btn-export{display:flex;align-items:center;gap:7px;padding:8px 16px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:13px;font-weight:600;background:#fff;cursor:pointer;color:#374151}
    .btn-export:hover{border-color:#4F46E5;color:#4F46E5}
    .btn-primary{padding:9px 18px;background:#4F46E5;color:#fff;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer}
    .btn-primary:hover{background:#4338CA}
    .filter-bar{display:flex;flex-wrap:wrap;gap:10px;background:#fff;border:1px solid #E8EAF6;border-radius:12px;padding:14px 16px;margin-bottom:16px}
    .search-wrap{display:flex;align-items:center;gap:8px;flex:1;min-width:200px;border:1.5px solid #E5E7EB;border-radius:9px;padding:8px 12px}
    .search-wrap input{border:none;outline:none;flex:1;font-size:13.5px}
    .filter-bar select{padding:8px 12px;border:1.5px solid #E5E7EB;border-radius:9px;font-size:13px;background:#fff;cursor:pointer;outline:none}
    .filter-bar select:focus{border-color:#4F46E5}
    .table-card{background:#fff;border-radius:14px;border:1px solid #E8EAF6;overflow:hidden}
    .tx-table{width:100%;border-collapse:collapse}
    .tx-table th{font-size:11.5px;font-weight:700;color:#9CA3AF;letter-spacing:.6px;padding:14px 16px;text-align:left;border-bottom:1px solid #F3F4F6;background:#FAFAFA}
    .tx-tr{transition:background .1s}
    .tx-tr:hover{background:#FAFBFF}
    .tx-tr td{padding:14px 16px;border-bottom:1px solid #F9FAFB;vertical-align:middle}
    .tx-title-cell{display:flex;align-items:center;gap:10px}
    .tx-icon{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex-shrink:0}
    .tx-icon.income{background:#ECFDF5;color:#059669}
    .tx-icon.expense{background:#FEF2F2;color:#EF4444}
    .t-name{font-size:13.5px;font-weight:600;color:#1a1a2e}
    .t-note{font-size:11.5px;color:#9CA3AF;margin-top:2px}
    .cat-chip{font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;display:inline-block}
    .t-sem{font-size:11px;color:#9CA3AF;margin-top:4px}
    .t-date{font-size:12.5px;color:#6B7280;display:flex;align-items:center;gap:5px}
    .status-chip{font-size:12px;font-weight:600;padding:3px 10px;border-radius:20px;display:inline-flex;align-items:center;gap:4px}
    .status-chip.done{background:#ECFDF5;color:#059669}
    .status-chip.pending{background:#FEF3C7;color:#D97706}
    .amount-cell{font-size:14px;font-weight:700;text-align:right}
    .amount-cell.income{color:#059669}
    .amount-cell.expense{color:#EF4444}
    .actions-cell{text-align:center}
    .act-btn{background:none;border:none;cursor:pointer;font-size:15px;padding:4px;border-radius:6px}
    .act-btn:hover{background:#F3F4F6}
    .act-btn.del:hover{background:#FEF2F2}
    .empty-row{text-align:center;color:#9CA3AF;font-size:13.5px;padding:40px}
    .pagination{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-top:1px solid #F3F4F6}
    .page-info{font-size:13px;color:#6B7280}
    .page-btns{display:flex;gap:4px}
    .page-btns button{width:32px;height:32px;border:1.5px solid #E5E7EB;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;font-weight:600}
    .page-btns button.current{background:#4F46E5;color:#fff;border-color:#4F46E5}
    .page-btns button:disabled{opacity:.4;cursor:not-allowed}
    /* Modal */
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:1000}
    .modal{background:#fff;border-radius:16px;width:520px;max-width:95vw;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.2)}
    .modal-head{display:flex;justify-content:space-between;align-items:center;padding:20px 24px 0}
    .modal-head h3{font-size:17px;font-weight:800;color:#1a1a2e}
    .modal-close{background:none;border:none;font-size:18px;cursor:pointer;color:#9CA3AF}
    .modal-body{padding:0 24px}
    .type-toggle{display:flex;gap:8px;padding:16px 0 8px}
    .type-toggle button{flex:1;padding:9px;border-radius:8px;border:1.5px solid #E5E7EB;font-size:13.5px;font-weight:600;cursor:pointer;background:#fff;color:#6B7280;transition:all .15s}
    .type-toggle button.active-chi{background:#FEF2F2;border-color:#EF4444;color:#EF4444}
    .type-toggle button.active-thu{background:#ECFDF5;border-color:#059669;color:#059669}
    .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding-bottom:4px}
    .fg{display:flex;flex-direction:column;gap:5px}
    .fg.full{grid-column:span 2}
    .fg label{font-size:12.5px;font-weight:600;color:#374151}
    .fg input,.fg select{padding:9px 12px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13.5px;outline:none;width:100%}
    .fg input:focus,.fg select:focus{border-color:#4F46E5}
    .radio-group{display:flex;gap:20px}
    .radio{display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer}
    .modal-actions{display:flex;justify-content:flex-end;gap:10px;padding:20px 24px}
    .btn-cancel{padding:9px 20px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13.5px;cursor:pointer;background:#fff;color:#6B7280;font-weight:600}
    .btn-submit{padding:9px 24px;background:#4F46E5;color:#fff;border:none;border-radius:8px;font-size:13.5px;font-weight:700;cursor:pointer}
    .btn-submit:hover:not(:disabled){background:#4338CA}
    .btn-submit:disabled{opacity:.6;cursor:not-allowed}
  `]
})
export class TransactionsComponent implements OnInit {
  semSvc  = inject(SemesterService);
  catSvc  = inject(CategoryService);
  private txSvc = inject(TransactionService);

  transactions = signal<Transaction[]>([]);
  page         = signal<PageResponse<Transaction> | null>(null);
  showModal    = signal(false);
  editingId    = signal<number | null>(null);
  saving       = signal(false);
  currentPage  = signal(0);

  filters = { keyword: '', type: '' as any, semesterId: '' as any, categoryId: '' as any, status: '' as any };
  form = { title:'', note:'', amount: null as number|null, transactionType:'CHI' as any, categoryId:0, semesterId:0, transactionDate: new Date().toISOString().slice(0,16), status:'COMPLETED' as any };

  filteredCats() { return this.catSvc.getForType(this.form.transactionType); }
  resetCat()     { const c = this.filteredCats(); this.form.categoryId = c[0]?.id ?? 0; }

  ngOnInit() {
    this.semSvc.loadAll().subscribe();
    this.catSvc.loadAll().subscribe();
    this.semSvc.loadCurrent().subscribe(r => {
      this.filters.semesterId = r.data.id;
      this.form.semesterId = r.data.id;
      this.load();
    });
  }

  load(page = 0) {
    this.currentPage.set(page);
    this.txSvc.search({
      keyword:    this.filters.keyword   || undefined,
      type:       this.filters.type      || undefined,
      semesterId: this.filters.semesterId || undefined,
      categoryId: this.filters.categoryId || undefined,
      status:     this.filters.status    || undefined,
      page, size: 15
    }).subscribe(r => {
      this.transactions.set(r.data.content);
      this.page.set(r.data);
    });
  }

  onFilterChange() { this.load(0); }
  goPage(p: number) { this.load(p); }
  pageNumbers() {
    const total = this.page()?.totalPages ?? 0;
    return Array.from({ length: Math.min(total, 7) }, (_, i) => i);
  }

  openModal() { this.showModal.set(true); }
  closeModal() { this.showModal.set(false); this.editingId.set(null); }

  editTx(tx: Transaction) {
    this.editingId.set(tx.id);
    this.form = {
      title: tx.title, note: tx.note ?? '', amount: tx.amount,
      transactionType: tx.transactionType, categoryId: tx.categoryId,
      semesterId: tx.semesterId,
      transactionDate: new Date(tx.transactionDate).toISOString().slice(0,16),
      status: tx.status
    };
    this.showModal.set(true);
  }

  deleteTx(id: number) {
    if (!confirm('Xóa giao dịch này?')) return;
    this.txSvc.delete(id).subscribe(() => this.load(this.currentPage()));
  }

  submitTx() {
    if (!this.form.title || !this.form.amount) return;
    this.saving.set(true);
    const req = { ...this.form, transactionDate: new Date(this.form.transactionDate).toISOString() };
    const call = this.editingId()
      ? this.txSvc.update(this.editingId()!, req)
      : this.txSvc.create(req as any);
    call.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.load(this.currentPage()); },
      error: () => this.saving.set(false)
    });
  }

  exportExcel() {
    const semId = +this.filters.semesterId || 0;
    if (!semId) { alert('Vui lòng chọn học kỳ để xuất Excel'); return; }
    this.txSvc.exportExcel(semId).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'GiaoDich.xlsx'; a.click();
      URL.revokeObjectURL(url);
    });
  }

  formatDate(iso: string) {
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} - ${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
  }
}
