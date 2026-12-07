package com.studentwallet.config;

import com.studentwallet.model.*;
import com.studentwallet.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Tự động seed dữ liệu mẫu khi khởi động lần đầu.
 * Chạy idempotent — kiểm tra trước khi insert.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataSeeder {

    private final CategoryRepository   categoryRepo;
    private final SemesterRepository   semesterRepo;
    private final StudentRepository    studentRepo;
    private final TransactionRepository txRepo;
    private final BudgetLimitRepository budgetRepo;
    private final PasswordEncoder      encoder;

    @Bean
    @Transactional
    public CommandLineRunner seed() {
        return args -> {
            seedCategories();
            Semester hk1 = seedSemesters();
            Student  minh = seedStudent(hk1);
            seedBudgets(minh, hk1);
            seedTransactions(minh, hk1);
            log.info("✅  DataSeeder hoàn tất.");
        };
    }

    // ── 1. DANH MỤC ─────────────────────────────────────────────────────
    private void seedCategories() {
        if (categoryRepo.count() > 0) return;

        List<Category> cats = List.of(
            cat("HOC_PHI",               "Học phí",                     "#4F46E5","graduation-cap", Category.ApplicableType.CHI,  1),
            cat("TAI_LIEU",              "Tài liệu",                    "#D97706","book-open",       Category.ApplicableType.CHI,  2),
            cat("DUNG_CU",               "Dụng cụ học tập",             "#7C3AED","tool",            Category.ApplicableType.CHI,  3),
            cat("DI_LAI",                "Đi lại",                      "#059669","bus",             Category.ApplicableType.CHI,  4),
            cat("SINH_HOAT_PHI",         "Sinh hoạt phí",               "#DC2626","utensils",        Category.ApplicableType.CHI,  5),
            cat("KHAC_CHI",              "Chi phí khác",                "#6B7280","more-horizontal",  Category.ApplicableType.CHI,  6),
            cat("HOC_BONG_KHUYEN_KHICH", "Học bổng khuyến khích",       "#0EA5E9","award",           Category.ApplicableType.THU,  7),
            cat("HOC_BONG_CHINH_SACH",   "Học bổng chính sách",         "#10B981","shield",          Category.ApplicableType.THU,  8),
            cat("THU_NHAP_GIA_DINH",     "Gia đình gửi",                "#F59E0B","home",            Category.ApplicableType.THU,  9),
            cat("LUONG_PART_TIME",        "Lương part-time",             "#8B5CF6","briefcase",       Category.ApplicableType.THU, 10),
            cat("KHAC_THU",              "Thu nhập khác",               "#6B7280","plus-circle",     Category.ApplicableType.THU, 11)
        );
        categoryRepo.saveAll(cats);
        log.info("Seed {} danh mục.", cats.size());
    }

    private Category cat(String code, String name, String color, String icon,
                          Category.ApplicableType type, int order) {
        return Category.builder()
                .code(code).name(name).color(color).icon(icon)
                .applicableType(type).displayOrder(order)
                .isSystem(true).isActive(true).build();
    }

    // ── 2. HỌC KỲ ───────────────────────────────────────────────────────
    private Semester seedSemesters() {
        if (semesterRepo.count() > 0) return semesterRepo.findByIsCurrent(true).orElseThrow();

        Semester hk1prev = Semester.builder()
                .name("Học kỳ 2 2025-2026").shortName("HK2 25-26")
                .startDate(LocalDate.of(2026, 1, 6)).endDate(LocalDate.of(2026, 5, 31))
                .academicYear("2025-2026").semesterNumber(2).isCurrent(false).build();

        Semester hk1 = Semester.builder()
                .name("Học kỳ 1 2026-2027").shortName("HK1 26-27")
                .startDate(LocalDate.of(2026, 8, 31)).endDate(LocalDate.of(2027, 1, 10))
                .academicYear("2026-2027").semesterNumber(1).isCurrent(true).build();

        semesterRepo.saveAll(List.of(hk1prev, hk1));
        log.info("Seed 2 học kỳ.");
        return hk1;
    }

    // ── 3. SINH VIÊN ─────────────────────────────────────────────────────
    private Student seedStudent(Semester currentSemester) {
        if (studentRepo.existsByMssv("20246012")) {
            return studentRepo.findByMssv("20246012").orElseThrow();
        }
        Student s = Student.builder()
                .mssv("20246012")
                .fullName("Nguyễn Văn Minh")
                .email("minh.nv2024@sis.hust.edu.vn")
                .passwordHash(encoder.encode("123456"))
                .faculty("Khoa / Viện SIS")
                .avatarIndex(0)
                .emailReportEnabled(true)
                .budgetAlertThreshold(90)
                .currentSemesterId(currentSemester.getId())
                .build();
        studentRepo.save(s);
        log.info("Seed sinh viên: {}", s.getMssv());
        return s;
    }

    // ── 4. HẠN MỨC NGÂN SÁCH ────────────────────────────────────────────
    private void seedBudgets(Student student, Semester semester) {
        if (budgetRepo.count() > 0) return;

        record BL(String code, long limit) {}
        List<BL> data = List.of(
            new BL("HOC_PHI",        10_000_000L),
            new BL("TAI_LIEU",        2_000_000L),
            new BL("DUNG_CU",         6_000_000L),
            new BL("DI_LAI",          1_000_000L),
            new BL("SINH_HOAT_PHI",   4_000_000L),
            new BL("KHAC_CHI",        2_000_000L)
        );

        List<BudgetLimit> budgets = data.stream().map(bl -> {
            Category cat = categoryRepo.findByCode(bl.code()).orElseThrow();
            return BudgetLimit.builder()
                    .student(student).category(cat).semester(semester)
                    .limitAmount(BigDecimal.valueOf(bl.limit())).build();
        }).toList();

        budgetRepo.saveAll(budgets);
        log.info("Seed {} hạn mức ngân sách.", budgets.size());
    }

    // ── 5. GIAO DỊCH MẪU ─────────────────────────────────────────────────
    private void seedTransactions(Student student, Semester semester) {
        if (txRepo.count() > 0) return;

        Category hocPhi   = cat("HOC_PHI");
        Category taiLieu  = cat("TAI_LIEU");
        Category dungCu   = cat("DUNG_CU");
        Category diLai    = cat("DI_LAI");
        Category sinhHoat = cat("SINH_HOAT_PHI");
        Category giaDisnh = cat("THU_NHAP_GIA_DINH");
        Category hocBong  = cat("HOC_BONG_KHUYEN_KHICH");

        List<Transaction> txs = List.of(
            tx(student, semester, "abv", null, 190_000, Transaction.TransactionType.CHI,
               hocPhi, "2026-05-24T20:50", Transaction.TransactionStatus.PENDING),
            tx(student, semester, "Giáo trình Thiết kế UI/UX",
               "Sách nhập môn thiết kế giao diện đại học",
               450_000, Transaction.TransactionType.CHI,
               taiLieu, "2026-05-24T14:30", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Đóng học phí đợt 1",
               "Đóng qua cổng Quyết toán Công nghệ thông tin",
               6_000_000, Transaction.TransactionType.CHI,
               hocPhi, "2026-05-23T09:00", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Gia đình gửi sinh hoạt phí",
               "Bố mẹ chuyển khoản ngân hàng BIDV",
               10_000_000, Transaction.TransactionType.THU,
               giaDisnh, "2026-05-20T11:20", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Ăn trưa căng tin B10",
               "Suất cơm sườn chả trứng",
               35_000, Transaction.TransactionType.CHI,
               sinhHoat, "2026-05-19T11:45", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Học bổng khuyến khích học tập kỳ trước",
               "Nhận tiền mặt phòng tài chính",
               15_000_000, Transaction.TransactionType.THU,
               hocBong, "2026-05-15T08:00", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Mua màn hình Dell Ultrasharp", null,
               4_200_000, Transaction.TransactionType.CHI,
               dungCu, "2026-05-13T10:00", Transaction.TransactionStatus.COMPLETED),
            tx(student, semester, "Xe buýt tháng 5", null,
               100_000, Transaction.TransactionType.CHI,
               diLai, "2026-05-01T07:00", Transaction.TransactionStatus.COMPLETED)
        );

        txRepo.saveAll(txs);
        log.info("Seed {} giao dịch mẫu.", txs.size());
    }

    private Category cat(String code) {
        return categoryRepo.findByCode(code).orElseThrow(
                () -> new RuntimeException("Category not found: " + code));
    }

    private Transaction tx(Student student, Semester semester,
                            String title, String note, long amount,
                            Transaction.TransactionType type,
                            Category category, String dateStr,
                            Transaction.TransactionStatus status) {
        return Transaction.builder()
                .student(student).semester(semester).category(category)
                .title(title).note(note)
                .amount(BigDecimal.valueOf(amount))
                .transactionType(type)
                .transactionDate(LocalDateTime.parse(dateStr))
                .status(status)
                .build();
    }
}
