package com.studentwallet.service;

import com.studentwallet.dto.BudgetDTO;
import com.studentwallet.exception.UnauthorizedException;
import com.studentwallet.model.*;
import com.studentwallet.repository.BudgetLimitRepository;
import com.studentwallet.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class BudgetService {

    private final BudgetLimitRepository  budgetLimitRepository;
    private final TransactionRepository  transactionRepository;
    private final CategoryService        categoryService;
    private final SemesterService        semesterService;

    // =====================================================================
    //  XEM TOÀN BỘ NGÂN SÁCH HỌC KỲ
    // =====================================================================
    @Transactional(readOnly = true)
    public BudgetDTO.SemesterBudgetResponse getSemesterBudget(Long studentId, Long semesterId) {
        Semester semester = semesterService.findById(semesterId);

        List<BudgetLimit> limits = budgetLimitRepository.findByStudentIdAndSemesterId(studentId, semesterId);

        // Chi phí thực tế theo từng categoryId
        List<Object[]> expRaw = transactionRepository.sumExpenseGroupByCategory(studentId, semesterId);
        Map<Long, BigDecimal> spentMap = new HashMap<>();
        for (Object[] row : expRaw) {
            spentMap.put(((Number) row[0]).longValue(), (BigDecimal) row[3]);
        }

        List<BudgetDTO.CategoryBudgetResponse> catResponses = limits.stream()
                .map(bl -> buildCategoryResponse(bl, spentMap.getOrDefault(bl.getCategory().getId(), BigDecimal.ZERO)))
                .toList();

        BigDecimal totalIncome  = transactionRepository.sumIncomeBySemester(studentId, semesterId);
        BigDecimal totalSpent   = transactionRepository.sumExpenseBySemester(studentId, semesterId);
        BigDecimal totalRemain  = totalIncome.subtract(totalSpent);
        double     overallPct   = pct(totalSpent, totalIncome);

        return BudgetDTO.SemesterBudgetResponse.builder()
                .semesterId(semesterId)
                .semesterName(semester.getName())
                .totalIncome(totalIncome)
                .totalSpent(totalSpent)
                .totalRemaining(totalRemain)
                .overallUsedPercent(overallPct)
                .categories(catResponses)
                .build();
    }

    // =====================================================================
    //  UPSERT HẠN MỨC  (tạo mới hoặc cập nhật nếu đã có)
    // =====================================================================
    public BudgetDTO.CategoryBudgetResponse upsertLimit(Student student, BudgetDTO.UpsertRequest req) {
        Category category = categoryService.findById(req.getCategoryId());
        Semester semester = semesterService.findById(req.getSemesterId());

        BudgetLimit bl = budgetLimitRepository
                .findByStudentIdAndCategoryIdAndSemesterId(
                        student.getId(), req.getCategoryId(), req.getSemesterId())
                .orElseGet(() -> BudgetLimit.builder()
                        .student(student)
                        .category(category)
                        .semester(semester)
                        .build());

        bl.setLimitAmount(req.getLimitAmount());
        BudgetLimit saved = budgetLimitRepository.save(bl);

        BigDecimal spent = transactionRepository.sumExpenseByCategory(
                student.getId(), req.getSemesterId(), req.getCategoryId());

        log.info("Upsert hạn mức: cat={} sem={} limit={}đ sv={}",
                category.getName(), semester.getName(), req.getLimitAmount(), student.getMssv());
        return buildCategoryResponse(saved, spent);
    }

    // =====================================================================
    //  BULK UPSERT  (cập nhật nhiều danh mục cùng lúc)
    // =====================================================================
    public List<BudgetDTO.CategoryBudgetResponse> bulkUpsert(
            Student student, BudgetDTO.BulkUpsertRequest req) {
        return req.getLimits().stream().map(cl ->
                upsertLimit(student, BudgetDTO.UpsertRequest.builder()
                        .semesterId(req.getSemesterId())
                        .categoryId(cl.getCategoryId())
                        .limitAmount(cl.getLimitAmount())
                        .build())
        ).toList();
    }

    // =====================================================================
    //  XÓA HẠN MỨC
    // =====================================================================
    public void deleteLimit(Long studentId, Long limitId) {
        if (!budgetLimitRepository.existsByIdAndStudentId(limitId, studentId))
            throw new UnauthorizedException("Không có quyền xóa hạn mức này");
        budgetLimitRepository.deleteById(limitId);
    }

    // =====================================================================
    //  PRIVATE HELPERS
    // =====================================================================
    private BudgetDTO.CategoryBudgetResponse buildCategoryResponse(BudgetLimit bl, BigDecimal spent) {
        BigDecimal limit     = bl.getLimitAmount();
        BigDecimal remaining = limit.subtract(spent).max(BigDecimal.ZERO);
        double     usedPct   = pct(spent, limit);
        String     safety    = usedPct >= 100 ? "VUOT_HAN_MUC" : usedPct >= 90 ? "CANH_BAO" : "AN_TOAN";
        String     safetyLbl = switch (safety) {
            case "VUOT_HAN_MUC" -> "Vượt hạn mức (" + usedPct + "%)";
            case "CANH_BAO"     -> "Cảnh báo ("     + usedPct + "%)";
            default             -> "An toàn ("      + usedPct + "%)";
        };

        Category cat = bl.getCategory();
        Semester sem = bl.getSemester();
        return BudgetDTO.CategoryBudgetResponse.builder()
                .budgetLimitId(bl.getId())
                .categoryId(cat.getId()).categoryCode(cat.getCode())
                .categoryName(cat.getName()).categoryColor(cat.getColor())
                .categoryIcon(cat.getIcon())
                .semesterId(sem.getId()).semesterName(sem.getName())
                .limitAmount(limit).spentAmount(spent)
                .remainingAmount(remaining).usedPercent(usedPct)
                .safetyStatus(safety).safetyLabel(safetyLbl)
                .build();
    }

    private double pct(BigDecimal part, BigDecimal total) {
        if (total == null || total.compareTo(BigDecimal.ZERO) == 0) return 0.0;
        return part.multiply(BigDecimal.valueOf(100))
                   .divide(total, 1, RoundingMode.HALF_UP).doubleValue();
    }
}
