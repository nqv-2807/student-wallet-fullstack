import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService } from '../../core/services/budget.service';
import { SemesterService } from '../../core/services/semester.service';
import { CategoryService } from '../../core/services/category.service';
import { SemesterBudget, CategoryBudget } from '../../core/models';
import { VndPipe } from '../../shared/pipes/vnd.pipe';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule, VndPipe],
  template: `
<div class="budget-page">
  <div class="page-header">
    <div>
      <h1 class="page-title">Ngân sách học tập &amp; Sinh hoạt 🏡</h1>
      <p class="page-sub">Thiết lập hạn mức chi tiêu cho từng danh mục để luôn duy trì sức khỏe tài chính lành mạnh.</p>
    </div>
    <select class="sem-select" (change)="onSemChange($event)">
      <option [value]="s.id" *ngFor="let s of semSvc.semesters()">{{ s.name }}</option>
    </select>
  </div>

  <!-- Summary banner -->
  <div class="summary-banner" *ngIf="budget()">
    <div class="summary-left">
      <div class="summary-tag">🔔 GIÁM SÁT NGÂN SÁCH HỌC KỲ {{ budget()!.semesterName | uppercase }}</div>
      <div class="summary-text">
        Bạn đã sử dụng <strong class="red">{{ budget()!.totalSpent | vnd }}</strong> trong số hạn mức tổng là
        <strong>{{ budget()!.totalIncome | vnd }}</strong> để ra.
      </div>
      <div class="progress-row">
        <span class="progress-label">Tiến trình sử dụng ngân sách chung:</span>
        <span class="progress-pct">{{ budget()!.overallUsedPercent }}%</span>
      </div>
      <div class="progress-bar-wrap"><div class="progress-bar" [style.width.%]="budget()!.overallUsedPercent" [class.warn]="budget()!.overallUsedPercent >= 90"></div></div>
    </div>
    <div class="summary-right">
      <div class="remain-label">SỐ TIỀN CÒN LẠI</div>
      <div class="remain-val">{{ budget()!.totalRemaining | vnd }}</div>
      <div class="remain-note">Vui lòng ghi chép số tiếu đặn.</div>
    </div>
  </div>

  <!-- Category budget grid -->
  <div class="budget-grid" *ngIf="budget()">
    <div class="budget-card" *ngFor="let cat of budget()!.categories">
      <div class="bc-head">
        <span class="bc-dot" [style.background]="cat.categoryColor"></span>
        <span class="bc-name">{{ cat.categoryName }} &amp; Khóa học</span>
        <span class="bc-hint">Hạn mức để xuất kỳ này</span>
        <button class="bc-edit" (click)="openEdit(cat)" title="Sửa hạn mức">✏️</button>
      </div>
      <div class="bc-amounts">
        <span>Đã tiêu: <strong>{{ cat.spentAmount | vnd }}</strong></span>
        <span class="bc-limit">Giới hạn: {{ cat.limitAmount | vnd }}</span>
      </div>
      <div class="bc-bar-wrap">
        <div class="bc-bar" [style.width.%]="cat.usedPercent" [style.background]="cat.categoryColor" [class.over]="cat.usedPercent >= 100"></div>
      </div>
      <div class="bc-footer">
        <span class="bc-sem">Học kỳ: {{ cat.semesterName }}</span>
        <span class="bc-status" [class.safe]="cat.safetyStatus==='AN_TOAN'" [class.warn]="cat.safetyStatus==='CANH_BAO'" [class.over]="cat.safetyStatus==='VUOT_HAN_MUC'">
          ✓ {{ cat.safetyLabel }}
        </span>
      </div>
    </div>

    <!-- Add new category limit card -->
    <div class="budget-card add-card" (click)="openAdd()">
      <div class="add-icon">+</div>
      <div class="add-text">Thêm hạn mức danh mục mới</div>
    </div>
  </div>
</div>

<!-- Edit / Add limit modal -->
<div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
  <div class="modal" (click)="$event.stopPropagation()">
    <div class="modal-head">
      <h3>{{ editingCat() ? 'Sửa hạn mức: ' + editingCat()!.categoryName : 'Thêm hạn mức mới' }}</h3>
      <button class="modal-close" (click)="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div class="fg" *ngIf="!editingCat()">
        <label>Danh mục</label>
        <select [(ngModel)]="editForm.categoryId">
          <option [value]="c.id" *ngFor="let c of catSvc.categories()">{{ c.name }}</option>
        </select>
      </div>
      <div class="fg">
        <label>Hạn mức chi tiêu (VND)</label>
        <input type="number" [(ngModel)]="editForm.limitAmount" min="1" placeholder="VD: 10000000" />
      </div>
      <div class="fg" *ngIf="editingCat()">
        <div class="current-info">
          <div>Đã tiêu: <strong style="color:#EF4444">{{ editingCat()!.spentAmount | vnd }}</strong></div>
          <div>Còn lại: <strong style="color:#059669">{{ editingCat()!.remainingAmount | vnd }}</strong></div>
        </div>
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn-delete" *ngIf="editingCat()" (click)="deleteLimit()">Xóa hạn mức</button>
      <button class="btn-cancel" (click)="closeModal()">Hủy</button>
      <button class="btn-submit" (click)="saveLimit()" [disabled]="saving()">{{ saving() ? 'Đang lưu...' : 'Lưu hạn mức' }}</button>
    </div>
  </div>
</div>`,
  styles: [`
    .budget-page{max-width:1100px}
    .page-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px}
    .page-title{font-size:22px;font-weight:800;color:#1a1a2e}
    .page-sub{font-size:13px;color:#6B7280;margin-top:4px}
    .sem-select{padding:8px 14px;border:1.5px solid #E5E7EB;border-radius:10px;font-size:13.5px;background:#fff;cursor:pointer;outline:none}
    .summary-banner{background:#fff;border:1px solid #E8EAF6;border-radius:14px;padding:22px 28px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px}
    .summary-tag{font-size:11.5px;font-weight:700;color:#4F46E5;letter-spacing:.5px;margin-bottom:10px}
    .summary-text{font-size:14px;color:#374151;margin-bottom:12px}
    .red{color:#EF4444}
    .progress-row{display:flex;justify-content:space-between;font-size:13px;color:#6B7280;margin-bottom:6px}
    .progress-pct{font-weight:700;color:#4F46E5}
    .progress-bar-wrap{height:8px;background:#EEF2FF;border-radius:4px;overflow:hidden;width:100%}
    .progress-bar{height:100%;background:#4F46E5;border-radius:4px;transition:width .5s}
    .progress-bar.warn{background:#EF4444}
    .summary-left{flex:1}
    .summary-right{text-align:right;flex-shrink:0}
    .remain-label{font-size:11.5px;font-weight:700;color:#9CA3AF;letter-spacing:.5px}
    .remain-val{font-size:28px;font-weight:800;color:#4F46E5;margin:4px 0}
    .remain-note{font-size:12px;color:#9CA3AF}
    .budget-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .budget-card{background:#fff;border:1px solid #E8EAF6;border-radius:14px;padding:20px}
    .bc-head{display:flex;align-items:center;gap:8px;margin-bottom:14px}
    .bc-dot{width:12px;height:12px;border-radius:50%;flex-shrink:0}
    .bc-name{font-size:14px;font-weight:700;color:#1a1a2e;flex:1}
    .bc-hint{font-size:11px;color:#9CA3AF}
    .bc-edit{background:none;border:none;cursor:pointer;font-size:15px;padding:2px 4px;border-radius:6px}
    .bc-edit:hover{background:#F3F4F6}
    .bc-amounts{display:flex;justify-content:space-between;font-size:13px;color:#374151;margin-bottom:10px}
    .bc-limit{color:#9CA3AF}
    .bc-bar-wrap{height:7px;background:#F3F4F6;border-radius:4px;overflow:hidden;margin-bottom:12px}
    .bc-bar{height:100%;border-radius:4px;transition:width .5s;max-width:100%}
    .bc-bar.over{background:#EF4444!important}
    .bc-footer{display:flex;justify-content:space-between;align-items:center;font-size:12px}
    .bc-sem{color:#9CA3AF}
    .bc-status{font-weight:600}
    .bc-status.safe{color:#059669}
    .bc-status.warn{color:#D97706}
    .bc-status.over{color:#EF4444}
    .add-card{display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;min-height:160px;border:2px dashed #E5E7EB;background:#FAFAFA;transition:all .15s}
    .add-card:hover{border-color:#4F46E5;background:#EEF2FF}
    .add-icon{font-size:32px;color:#9CA3AF;margin-bottom:8px}
    .add-text{font-size:13.5px;color:#6B7280;font-weight:600}
    /* Modal */
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:1000}
    .modal{background:#fff;border-radius:16px;width:400px;max-width:95vw;box-shadow:0 20px 60px rgba(0,0,0,.2)}
    .modal-head{display:flex;justify-content:space-between;align-items:center;padding:20px 24px 0}
    .modal-head h3{font-size:17px;font-weight:800;color:#1a1a2e}
    .modal-close{background:none;border:none;font-size:18px;cursor:pointer;color:#9CA3AF}
    .modal-body{padding:16px 24px}
    .fg{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
    .fg label{font-size:12.5px;font-weight:600;color:#374151}
    .fg input,.fg select{padding:10px 12px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13.5px;outline:none}
    .fg input:focus,.fg select:focus{border-color:#4F46E5}
    .current-info{display:flex;gap:20px;font-size:13px;color:#374151;background:#F9FAFB;padding:10px 14px;border-radius:8px}
    .modal-actions{display:flex;gap:8px;padding:12px 24px 20px;justify-content:flex-end}
    .btn-delete{padding:9px 16px;background:#FEF2F2;color:#EF4444;border:1px solid #FECACA;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;margin-right:auto}
    .btn-cancel{padding:9px 18px;border:1.5px solid #E5E7EB;border-radius:8px;font-size:13px;cursor:pointer;background:#fff;color:#6B7280;font-weight:600}
    .btn-submit{padding:9px 22px;background:#4F46E5;color:#fff;border:none;border-radius:8px;font-size:13.5px;font-weight:700;cursor:pointer}
    .btn-submit:disabled{opacity:.6;cursor:not-allowed}
  `]
})
export class BudgetComponent implements OnInit {
  semSvc   = inject(SemesterService);
  catSvc   = inject(CategoryService);
  private budgetSvc = inject(BudgetService);

  budget     = signal<SemesterBudget | null>(null);
  showModal  = signal(false);
  editingCat = signal<CategoryBudget | null>(null);
  saving     = signal(false);
  selectedSemId = signal(0);

  editForm = { categoryId: 0, limitAmount: 0 };

  ngOnInit() {
    this.semSvc.loadAll().subscribe();
    this.catSvc.loadAll().subscribe();
    this.semSvc.loadCurrent().subscribe(r => {
      this.selectedSemId.set(r.data.id);
      this.loadBudget(r.data.id);
    });
  }

  loadBudget(semId: number) {
    this.budgetSvc.getSemesterBudget(semId).subscribe(r => this.budget.set(r.data));
  }

  onSemChange(e: Event) {
    const id = +(e.target as HTMLSelectElement).value;
    this.selectedSemId.set(id);
    this.loadBudget(id);
  }

  openEdit(cat: CategoryBudget) {
    this.editingCat.set(cat);
    this.editForm = { categoryId: cat.categoryId, limitAmount: cat.limitAmount };
    this.showModal.set(true);
  }

  openAdd() {
    this.editingCat.set(null);
    this.editForm = { categoryId: this.catSvc.categories()[0]?.id ?? 0, limitAmount: 0 };
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); this.editingCat.set(null); }

  saveLimit() {
    if (!this.editForm.limitAmount) return;
    this.saving.set(true);
    this.budgetSvc.upsertLimit({
      categoryId: this.editForm.categoryId,
      semesterId: this.selectedSemId(),
      limitAmount: this.editForm.limitAmount
    }).subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadBudget(this.selectedSemId()); },
      error: () => this.saving.set(false)
    });
  }

  deleteLimit() {
    const cat = this.editingCat();
    if (!cat || !confirm(`Xóa hạn mức ${cat.categoryName}?`)) return;
    this.budgetSvc.deleteLimit(cat.budgetLimitId).subscribe(() => {
      this.closeModal(); this.loadBudget(this.selectedSemId());
    });
  }
}
