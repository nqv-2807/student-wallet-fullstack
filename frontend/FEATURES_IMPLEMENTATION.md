# 📧 Tính năng Báo cáo Email & Cảnh báo Chi tiêu

## ✅ Những gì đã triển khai

### Backend (Spring Boot)

#### 1. Entities
- **EmailReport** — Lưu lịch sử báo cáo email
  - `id, student_id, semester_id, subject, htmlContent, recipientEmail`
  - `status` (PENDING, SENT, FAILED), `sentAt`, `failureReason`
  
- **BudgetAlert** — Cảnh báo chi tiêu vượt ngưỡng
  - `id, budget_limit_id, student_id, category_id`
  - `triggeredPercent, spentAmount, limitAmount`
  - `status` (ACTIVE, DISMISSED), `message`
  - `lastAlertedAt` — để tránh alert lại trong 24h

#### 2. Services

**EmailReportService**
```java
@Scheduled(cron = "0 0 8 ? * MON") // Thứ 2 lúc 08:00
sendWeeklyReports() // Gửi báo cáo cho tất cả sinh viên có emailReportEnabled=true
```
- Tạo báo cáo HTML với: summary stats, monthly chart, category breakdown
- Gửi email (cần JavaMailSender)
- Lưu record (status = SENT/FAILED)

**BudgetAlertService**
```java
checkAndCreateAlerts(studentId, semesterId, alertThreshold)
```
- Kiểm tra chi tiêu mỗi danh mục
- Nếu chi ≥ ngưỡng (vd 90%) → tạo alert ACTIVE
- Tránh alert lại trong 24h nếu % không thay đổi

#### 3. Controller — ReportController
```
GET  /api/reports/emails           — Lịch sử báo cáo
GET  /api/reports/alerts           — Danh sách cảnh báo đang hoạt động
POST /api/reports/alerts/{id}/dismiss — Đánh dấu đã đọc
```

#### 4. Database schema
```sql
CREATE TABLE email_reports (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    semester_id BIGINT NOT NULL,
    subject VARCHAR(255) NOT NULL,
    html_content LONGTEXT,
    recipient_email VARCHAR(255) NOT NULL,
    status ENUM('PENDING', 'SENT', 'FAILED'),
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    failure_reason TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (semester_id) REFERENCES semesters(id)
);

CREATE TABLE budget_alerts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    budget_limit_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    triggered_percent INT NOT NULL,
    spent_amount DECIMAL(15,2) NOT NULL,
    limit_amount DECIMAL(15,2) NOT NULL,
    status ENUM('ACTIVE', 'DISMISSED'),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    dismissed_at TIMESTAMP,
    last_alerted_at TIMESTAMP,
    FOREIGN KEY (budget_limit_id) REFERENCES budget_limits(id),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

---

### Frontend (Angular 21)

#### 1. Services
- **ReportService** — GET emails, alerts, POST dismiss

#### 2. Components

**EmailReportsComponent** (trong Profile page)
```
- Lịch sử báo cáo email
- Status badge: ✓ Đã gửi, ✗ Thất bại, ◐ Đang xử lý
- Click để xem chi tiết email (mở modal hoặc trang mới)
```

**AlertsWidgetComponent** (Dashboard)
```
- Hiển thị top 3 cảnh báo đang hoạt động
- Badge ⚠️ với số lượng cảnh báo
- Nút dismiss (✓) để đánh dấu đã đọc
- Tự động refresh mỗi 5 phút
```

#### 3. Profile page integration
```
Thêm vào section BẢO MẬT:
- Toggle "Gửi báo cáo email hàng tuần"
- Slider "Ngưỡng cảnh báo chi tiêu danh mục" (50-100%)
- EmailReportsComponent hiển thị lịch sử
```

---

## 🚀 Cách sử dụng

### User (Frontend)

1. **Bật báo cáo email**
   - Vào Profile → Gửi báo cáo email hàng tuần (toggle ON)
   - Nhập email nhận (mặc định = email trong hồ sơ)
   - Save

2. **Đặt ngưỡng cảnh báo**
   - Profile → Slider "Ngưỡng cảnh báo chi tiêu danh mục" = 90%
   - Nếu chi tiêu ngành học ≥ 90% hạn mức → alert active
   - Save

3. **Xem báo cáo email**
   - Profile → Email Reports tab → Lịch sử
   - Click để xem chi tiết email (PDF/HTML)

4. **Xử lý cảnh báo**
   - Dashboard → Alerts widget (nếu có cảnh báo)
   - Click ✓ để đánh dấu đã đọc → disappear

### Admin/Developer (Backend)

1. **Cấu hình email service**
   ```properties
   # application.properties
   spring.mail.host=smtp.gmail.com
   spring.mail.port=587
   spring.mail.username=your-email@gmail.com
   spring.mail.password=app-password
   spring.mail.properties.mail.smtp.auth=true
   spring.mail.properties.mail.smtp.starttls.enable=true
   ```

2. **Bật scheduling**
   ```java
   @SpringBootApplication
   @EnableScheduling  // ← Thêm dòng này
   public class StudentWalletApplication { }
   ```

3. **Test báo cáo**
   - Gọi endpoint: `POST /api/reports/send-test` (tùy chọn)
   - Kiểm tra email nhận được

---

## 📋 Checklist còn lại

- [ ] Implement EmailService (JavaMailSender)
- [ ] HTML template engine (Thymeleaf) cho email
- [ ] Chart image embedding trong email (ChartJS → PNG)
- [ ] AlertsWidgetComponent integration vào DashboardComponent
- [ ] EmailReportsComponent integration vào ProfileComponent
- [ ] Alerts page riêng (list tất cả, filter, sort)
- [ ] Push notification thay vì chỉ email
- [ ] Webhook/Telegram notification
- [ ] Unit tests cho BudgetAlertService
- [ ] Integration tests cho scheduled jobs
- [ ] Database migration script (Flyway/Liquibase)

---

## 🔧 Configuration cần thêm vào Student model

```java
@Column(name = "email_report_enabled")
private boolean emailReportEnabled = true;

@Column(name = "budget_alert_threshold")
private Integer budgetAlertThreshold = 90;
```

Thêm vào Student repository:
```java
List<Student> findByEmailReportEnabledTrue();
```
