package com.studentwallet.controller;

import com.studentwallet.dto.ApiResponse;
import com.studentwallet.dto.BudgetDTO;
import com.studentwallet.model.Student;
import com.studentwallet.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GET  /api/budgets?semesterId=   → ngân sách toàn bộ học kỳ
 * PUT  /api/budgets/limit         → upsert hạn mức một danh mục
 * PUT  /api/budgets/limits/bulk   → upsert nhiều danh mục
 * DELETE /api/budgets/limit/{id}  → xóa hạn mức
 */
@RestController
@RequestMapping("/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<ApiResponse<BudgetDTO.SemesterBudgetResponse>> getSemesterBudget(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId) {
        return ResponseEntity.ok(ApiResponse.success(
                budgetService.getSemesterBudget(student.getId(), semesterId)));
    }

    @PutMapping("/limit")
    public ResponseEntity<ApiResponse<BudgetDTO.CategoryBudgetResponse>> upsertLimit(
            @AuthenticationPrincipal Student student,
            @Valid @RequestBody BudgetDTO.UpsertRequest req) {
        return ResponseEntity.ok(ApiResponse.success(
                budgetService.upsertLimit(student, req), "Cập nhật hạn mức thành công"));
    }

    @PutMapping("/limits/bulk")
    public ResponseEntity<ApiResponse<List<BudgetDTO.CategoryBudgetResponse>>> bulkUpsert(
            @AuthenticationPrincipal Student student,
            @Valid @RequestBody BudgetDTO.BulkUpsertRequest req) {
        return ResponseEntity.ok(ApiResponse.success(
                budgetService.bulkUpsert(student, req), "Cập nhật hạn mức thành công"));
    }

    @DeleteMapping("/limit/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLimit(
            @AuthenticationPrincipal Student student,
            @PathVariable Long id) {
        budgetService.deleteLimit(student.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Xóa hạn mức thành công"));
    }
}
