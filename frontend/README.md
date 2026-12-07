# 🎓 Student Wallet — Angular Frontend

**Angular 17 Standalone · Signals · HttpClient · Lazy Loading · CSS-in-Component**

---

## Cấu trúc project (22 files)

```
src/
├── index.html                          ← Entry HTML, Google Font Be Vietnam Pro
├── styles.css                          ← Global reset, skeleton, toast, responsive
├── main.ts                             ← Bootstrap App
└── app/
    ├── app.config.ts                   ← provideRouter, provideHttpClient, authInterceptor
    ├── app.routes.ts                   ← Lazy-loaded routes
    ├── app.component.ts                ← Root <router-outlet>
    ├── shell/
    │   └── shell.component.ts          ← Sidebar + Topbar + <router-outlet>
    ├── core/
    │   ├── models/index.ts             ← Tất cả TypeScript interfaces
    │   ├── guards/auth.guard.ts        ← JWT guard
    │   ├── interceptors/auth.interceptor.ts  ← Inject Bearer token
    │   └── services/
    │       ├── auth.service.ts         ← Login / logout / profile (signal)
    │       ├── semester.service.ts     ← CRUD học kỳ (signal)
    │       ├── category.service.ts     ← CRUD danh mục (signal)
    │       ├── transaction.service.ts  ← CRUD + search + export
    │       └── budget.service.ts       ← Upsert hạn mức
    ├── shared/
    │   └── pipes/vnd.pipe.ts           ← Format số tiền VND
    └── features/
        ├── auth/login.component.ts     ← Đăng nhập
        ├── dashboard/                  ← Tổng quan + donut chart + modal giao dịch
        ├── transactions/               ← Sổ giao dịch + lọc + CRUD + xuất Excel
        ├── budget/                     ← Ngân sách + progress bars + upsert hạn mức
        ├── analytics/                  ← Biểu đồ bar tháng + pie danh mục
        └── profile/                    ← Hồ sơ + đổi mật khẩu + thông tin kỹ thuật
```

---

## Các màn hình

| Route | Màn hình | Chức năng |
|---|---|---|
| `/login` | Đăng nhập | Form login → JWT → localStorage |
| `/dashboard` | Tổng quan | 3 stat cards, donut chart, recent txs, modal thêm giao dịch |
| `/transactions` | Sổ giao dịch | Table + 5 bộ lọc, CRUD, phân trang, xuất Excel |
| `/budget` | Ngân sách học kỳ | Progress bars từng danh mục, upsert hạn mức, xóa |
| `/analytics` | Thống kê chi tiết | Bar chart tháng, breakdown danh mục, so sánh kỳ trước |
| `/profile` | Tài khoản & Hồ sơ | Cập nhật thông tin, đổi mật khẩu, thông tin kỹ thuật |

---

## Tính năng kỹ thuật

### Angular 17 Signals
```typescript
// Reactive state không cần BehaviorSubject
summary = signal<SemesterSummary | null>(null);
this.txSvc.getSummary(semId).subscribe(r => this.summary.set(r.data));
```

### Lazy Loading (Code Splitting)
```typescript
// Mỗi feature chỉ load khi navigate đến
{ path: 'dashboard', loadComponent: () => import('./features/dashboard/...') }
```

### Auth Interceptor (tự động gắn JWT)
```typescript
const authReq = token
  ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
  : req;
```

### VND Pipe
```html
{{ tx.amount | vnd }}         <!-- 10.000.000 đ -->
{{ tx.amount | vnd:true }}    <!-- +10.000.000 đ -->
```

### CORS Proxy (dev)
```json
// proxy.conf.json — forward /api → http://localhost:8080
{ "/api": { "target": "http://localhost:8080" } }
```

---

## Cài đặt & Chạy

```bash
# 1. Cài dependencies
npm install

# 2. Chạy dev server (có proxy tự động sang Spring Boot :8080)
npm start
# → http://localhost:4200

# 3. Build production
npm run build:prod
# → dist/student-wallet-angular/
```

### Yêu cầu
- Node.js ≥ 18
- npm ≥ 9
- Spring Boot backend chạy tại `localhost:8080`

---

## Luồng dữ liệu

```
[Login] → POST /api/auth/login → lưu JWT + user vào localStorage
[Shell]  → load semesters + categories (signal toàn cục)
[Dashboard] → GET /api/transactions/summary?semesterId={id}
           → GET /api/transactions/recent?semesterId={id}
           → GET /api/transactions/category-breakdown?semesterId={id}
[Transactions] → GET /api/transactions?keyword=&type=&categoryId=&semesterId=...
[Budget]       → GET /api/budgets?semesterId={id}
               → PUT /api/budgets/limit   (upsert hạn mức)
[Analytics]    → GET /api/transactions/monthly-stats?semesterId={id}
               → GET /api/transactions/category-breakdown?semesterId={id}
[Profile]      → PUT /api/students/me    (cập nhật hồ sơ)
               → PUT /api/students/me/password
```

---

## Responsive

- **Desktop (≥1025px)**: Layout đầy đủ, grid 2-3 cột
- **Tablet (641-1024px)**: Grid về 1-2 cột, filter xếp dọc  
- **Mobile (≤640px)**: Form 1 cột, padding thu nhỏ

---

## Stack kỹ thuật

| Phần | Công nghệ |
|---|---|
| Framework | Angular 17 (Standalone Components) |
| State | Angular Signals |
| HTTP | HttpClient + Functional Interceptor |
| Routing | Angular Router (Lazy Load) |
| Forms | Reactive NgModel (Template-driven) |
| Styling | Component-scoped CSS + Global reset |
| Charts | SVG thuần (bar chart, donut) |
| Font | Be Vietnam Pro (Google Fonts) |
| Build | Angular CLI + Webpack |
| Proxy | angular-devkit proxy → Spring Boot |
