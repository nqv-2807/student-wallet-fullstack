# 🎓 Student Wallet — Backend API (Dữ liệu Động)

**Spring Boot 3.2 · Spring MVC · Spring Data JPA · Spring Security · MySQL 8.0 · JWT**

---

## Kiến trúc dữ liệu động

Thay vì hardcode enum, hệ thống dùng **bảng riêng**:

| Bảng | Vai trò |
|------|---------|
| `categories` | Danh mục thu/chi — thêm/sửa/xóa qua API |
| `semesters`  | Học kỳ — tạo mới mỗi năm qua API |
| `students`   | `current_semester_id` → FK động tới semesters |
| `transactions` | `category_id`, `semester_id` → FK động |
| `budget_limits`| `category_id`, `semester_id` → FK động |

---

## Cấu trúc project (35 files)

```
src/main/java/com/studentwallet/
├── config/
│   ├── DataSeeder.java          ← Tự động seed dữ liệu lần đầu
│   └── SecurityConfig.java
├── controller/
│   ├── AuthController.java
│   ├── BudgetController.java
│   ├── CategoryController.java  ← MỚI
│   ├── SemesterController.java  ← MỚI
│   └── TransactionController.java
├── service/
│   ├── AuthService.java
│   ├── BudgetService.java
│   ├── CategoryService.java     ← MỚI
│   ├── SemesterService.java     ← MỚI
│   └── TransactionService.java
├── repository/  (5 repos với JPQL query động)
├── model/       (Student, Transaction, Category, Semester, BudgetLimit)
├── dto/         (TransactionDTO, BudgetDTO, CategoryDTO, SemesterDTO, AuthDTO, ApiResponse)
├── security/    (JwtTokenProvider, JwtAuthenticationFilter)
└── exception/   (GlobalExceptionHandler + 3 custom exceptions)
```

---

## REST API Endpoints

### 🔐 Xác thực  `/api/auth`, `/api/students`
```
POST /api/auth/login                 → Đăng nhập, nhận JWT
GET  /api/students/me                → Xem hồ sơ
PUT  /api/students/me                → Cập nhật hồ sơ (currentSemesterId động)
PUT  /api/students/me/password       → Đổi mật khẩu
```

### 📚 Danh mục  `/api/categories`  (PUBLIC GET, AUTH POST/PUT/DELETE)
```
GET    /api/categories               → Tất cả danh mục active
GET    /api/categories?type=CHI      → Lọc theo THU / CHI
POST   /api/categories               → Tạo danh mục tùy chỉnh
PUT    /api/categories/{id}          → Cập nhật
DELETE /api/categories/{id}          → Xóa (non-system)
```

### 📅 Học kỳ  `/api/semesters`  (PUBLIC GET, AUTH POST/PUT/DELETE)
```
GET    /api/semesters                → Tất cả học kỳ
GET    /api/semesters/current        → Học kỳ hiện tại
POST   /api/semesters                → Tạo học kỳ mới
PUT    /api/semesters/{id}           → Cập nhật (set isCurrent=true để đổi kỳ)
DELETE /api/semesters/{id}           → Xóa (không phải current)
```

### 💳 Giao dịch  `/api/transactions`
```
POST   /api/transactions             → Thêm giao dịch THU/CHI
GET    /api/transactions             → Tìm kiếm + lọc (phân trang)
         ?keyword=&type=&categoryId=&semesterId=&status=
         &fromDate=&toDate=&page=&size=&sortBy=&sortDir=
PUT    /api/transactions/{id}        → Sửa giao dịch
DELETE /api/transactions/{id}        → Xóa giao dịch
GET    /api/transactions/summary?semesterId=          → Tổng quan học kỳ
GET    /api/transactions/recent?semesterId=&limit=    → Giao dịch gần đây
GET    /api/transactions/monthly-stats?semesterId=    → Biểu đồ tháng (bar)
GET    /api/transactions/category-breakdown?semesterId= → Biểu đồ tròn (pie)
GET    /api/transactions/export?semesterId=           → Xuất Excel
```

### 📊 Ngân sách  `/api/budgets`
```
GET  /api/budgets?semesterId=        → Ngân sách toàn bộ học kỳ
PUT  /api/budgets/limit              → Upsert hạn mức (tạo mới hoặc cập nhật)
PUT  /api/budgets/limits/bulk        → Bulk upsert nhiều danh mục
DEL  /api/budgets/limit/{id}         → Xóa hạn mức
```

---

## Ví dụ Request/Response

### Thêm giao dịch CHI
```json
POST /api/transactions
Authorization: Bearer <JWT>

{
  "title": "Giáo trình Thiết kế UI/UX",
  "note": "Sách nhập môn thiết kế giao diện",
  "amount": 450000,
  "transactionType": "CHI",
  "categoryId": 2,
  "semesterId": 2,
  "transactionDate": "2026-05-24T14:30:00",
  "status": "COMPLETED"
}
```

### Thêm giao dịch THU
```json
{
  "title": "Gia đình gửi sinh hoạt phí",
  "amount": 10000000,
  "transactionType": "THU",
  "categoryId": 9,
  "semesterId": 2,
  "transactionDate": "2026-05-20T11:20:00",
  "status": "COMPLETED"
}
```

### Sửa hạn mức ngân sách
```json
PUT /api/budgets/limit
{
  "categoryId": 1,
  "semesterId": 2,
  "limitAmount": 12000000
}
```

### Response wrapper chuẩn
```json
{
  "success": true,
  "message": "Ghi chép giao dịch thành công",
  "data": {
    "id": 1,
    "title": "Giáo trình Thiết kế UI/UX",
    "amount": 450000,
    "signedAmount": "-450.000 đ",
    "transactionType": "CHI",
    "transactionTypeLabel": "Khoản Chi (-)",
    "categoryId": 2,
    "categoryCode": "TAI_LIEU",
    "categoryName": "Tài liệu",
    "categoryColor": "#D97706",
    "semesterId": 2,
    "semesterName": "Học kỳ 1 2026-2027",
    "status": "COMPLETED",
    "statusLabel": "Hoàn thành"
  },
  "timestamp": "2026-05-24T14:30:01"
}
```

---

## Chạy project

```bash
# 1. Tạo database
mysql -u root -p < src/main/resources/schema.sql

# 2. Cấu hình DB password trong application.properties

# 3. Build và chạy
mvn spring-boot:run

# Lần đầu khởi động: DataSeeder tự động seed
# → 11 danh mục hệ thống
# → 2 học kỳ (HK2 25-26 + HK1 26-27 current)
# → 1 sinh viên: MSSV=20246012 / password=123456
# → 6 hạn mức ngân sách
# → 8 giao dịch mẫu

# Base URL: http://localhost:8080/api
```

---

## Luồng hoạt động (Angular/Android → Spring Boot)

```
[Client] Login (MSSV + password)
         → POST /api/auth/login
         → Nhận JWT token

[Client] Load danh mục + học kỳ (PUBLIC, không cần JWT)
         → GET /api/categories
         → GET /api/semesters/current

[Client] Dashboard
         → GET /api/transactions/summary?semesterId={id}
         → GET /api/transactions/recent?semesterId={id}

[Client] Thêm giao dịch
         → POST /api/transactions {categoryId, semesterId, ...}

[Client] Xem sổ giao dịch + lọc
         → GET /api/transactions?categoryId=1&type=CHI&semesterId=2

[Client] Ngân sách học kỳ
         → GET /api/budgets?semesterId={id}
         → PUT /api/budgets/limit (sửa hạn mức)
```
