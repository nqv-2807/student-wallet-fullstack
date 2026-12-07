// ── API Response Wrapper ───────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errorCode?: string;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

// ── Auth ───────────────────────────────────────────────────
export interface LoginRequest {
  mssv: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  mssv: string;
  fullName: string;
  email: string;
  faculty: string;
  avatarIndex: number;
  currentSemesterId: number;
}

export interface UpdateProfileRequest {
  fullName?: string;
  email?: string;
  avatarIndex?: number;
  emailReportEnabled?: boolean;
  budgetAlertThreshold?: number;
  currentSemesterId?: number;
}

// ── Category ───────────────────────────────────────────────
export type ApplicableType = 'THU' | 'CHI' | 'BOTH';

export interface Category {
  id: number;
  code: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  applicableType: ApplicableType;
  applicableTypeLabel: string;
  isSystem: boolean;
  isActive: boolean;
  displayOrder: number;
}

// ── Semester ───────────────────────────────────────────────
export interface Semester {
  id: number;
  name: string;
  shortName: string;
  startDate: string;
  endDate: string;
  academicYear: string;
  semesterNumber: number;
  isCurrent: boolean;
}

// ── Transaction ────────────────────────────────────────────
export type TransactionType   = 'THU' | 'CHI';
export type TransactionStatus = 'COMPLETED' | 'PENDING';

export interface Transaction {
  id: number;
  title: string;
  note?: string;
  amount: number;
  signedAmount: string;
  transactionType: TransactionType;
  transactionTypeLabel: string;
  categoryId: number;
  categoryCode: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  semesterId: number;
  semesterName: string;
  semesterShortName: string;
  transactionDate: string;
  status: TransactionStatus;
  statusLabel: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionRequest {
  title: string;
  note?: string;
  amount: number;
  transactionType: TransactionType;
  categoryId: number;
  semesterId: number;
  transactionDate: string;
  status: TransactionStatus;
}

export interface TransactionSearchParams {
  keyword?: string;
  type?: TransactionType;
  categoryId?: number;
  semesterId?: number;
  status?: TransactionStatus;
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export interface SemesterSummary {
  semesterId: number;
  semesterName: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  totalBudgetLimit?: number;
  usedPercent: number;
  incomeChangePercent?: number;
  expenseChangePercent?: number;
}

// ── Budget ─────────────────────────────────────────────────
export interface CategoryBudget {
  budgetLimitId: number;
  categoryId: number;
  categoryCode: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  semesterId: number;
  semesterName: string;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usedPercent: number;
  safetyStatus: 'AN_TOAN' | 'CANH_BAO' | 'VUOT_HAN_MUC';
  safetyLabel: string;
}

export interface SemesterBudget {
  semesterId: number;
  semesterName: string;
  totalIncome: number;
  totalSpent: number;
  totalRemaining: number;
  overallUsedPercent: number;
  categories: CategoryBudget[];
}

export interface UpsertBudgetRequest {
  categoryId: number;
  semesterId: number;
  limitAmount: number;
}

// ── Analytics ──────────────────────────────────────────────
export interface MonthlyStatItem {
  month: string;
  monthNum: number;
  income: number;
  expense: number;
}

export interface CategoryBreakdownItem {
  categoryId: number;
  categoryName: string;
  categoryColor: string;
  amount: number;
  formattedAmount: string;
  percent: number;
  percentLabel: string;
}
