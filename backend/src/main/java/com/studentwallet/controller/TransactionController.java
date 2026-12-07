package com.studentwallet.controller;

import com.studentwallet.dto.ApiResponse;
import com.studentwallet.dto.TransactionDTO;
import com.studentwallet.model.Student;
import com.studentwallet.model.Transaction;
import com.studentwallet.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * POST   /api/transactions                 → thêm giao dịch (THU/CHI)
 * GET    /api/transactions                 → tìm kiếm / lọc (phân trang)
 * PUT    /api/transactions/{id}            → sửa giao dịch
 * DELETE /api/transactions/{id}            → xóa giao dịch
 * GET    /api/transactions/summary         → tổng quan học kỳ
 * GET    /api/transactions/recent          → giao dịch gần đây
 * GET    /api/transactions/monthly-stats   → biểu đồ tháng
 * GET    /api/transactions/category-breakdown → biểu đồ tròn danh mục
 * GET    /api/transactions/export          → xuất Excel
 */
@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    // ── Thêm giao dịch ─────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<ApiResponse<TransactionDTO.Response>> create(
            @AuthenticationPrincipal Student student,
            @Valid @RequestBody TransactionDTO.CreateRequest req) {

        TransactionDTO.Response created = transactionService.create(student, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Ghi chép giao dịch thành công"));
    }

    // ── Tìm kiếm & lọc (phân trang) ───────────────────────────────────
    @GetMapping
    public ResponseEntity<ApiResponse<Page<TransactionDTO.Response>>> search(
            @AuthenticationPrincipal Student student,
            @RequestParam(required = false) String                     keyword,
            @RequestParam(required = false) Transaction.TransactionType type,
            @RequestParam(required = false) Long                        categoryId,
            @RequestParam(required = false) Long                        semesterId,
            @RequestParam(required = false) Transaction.TransactionStatus status,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate,
            @RequestParam(defaultValue = "0")              int    page,
            @RequestParam(defaultValue = "20")             int    size,
            @RequestParam(defaultValue = "transactionDate") String sortBy,
            @RequestParam(defaultValue = "desc")           String sortDir) {

        TransactionDTO.SearchRequest req = TransactionDTO.SearchRequest.builder()
                .keyword(keyword).transactionType(type)
                .categoryId(categoryId).semesterId(semesterId).status(status)
                .fromDate(fromDate).toDate(toDate)
                .page(page).size(size).sortBy(sortBy).sortDir(sortDir)
                .build();

        return ResponseEntity.ok(ApiResponse.success(transactionService.search(student.getId(), req)));
    }

    // ── Sửa giao dịch ─────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TransactionDTO.Response>> update(
            @AuthenticationPrincipal Student student,
            @PathVariable Long id,
            @Valid @RequestBody TransactionDTO.UpdateRequest req) {

        return ResponseEntity.ok(ApiResponse.success(
                transactionService.update(student.getId(), id, req), "Cập nhật giao dịch thành công"));
    }

    // ── Xóa giao dịch ─────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal Student student,
            @PathVariable Long id) {
        transactionService.delete(student.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Xóa giao dịch thành công"));
    }

    // ── Tổng quan học kỳ (Dashboard) ──────────────────────────────────
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<TransactionDTO.SemesterSummary>> summary(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId) {
        return ResponseEntity.ok(ApiResponse.success(
                transactionService.getSemesterSummary(student.getId(), semesterId)));
    }

    // ── Giao dịch gần đây ─────────────────────────────────────────────
    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<TransactionDTO.Response>>> recent(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId,
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(ApiResponse.success(
                transactionService.getRecent(student.getId(), semesterId, limit)));
    }

    // ── Biểu đồ thu-chi hàng tháng ────────────────────────────────────
    @GetMapping("/monthly-stats")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> monthlyStats(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId) {
        return ResponseEntity.ok(ApiResponse.success(
                transactionService.getMonthlyStats(student.getId(), semesterId)));
    }

    // ── Biểu đồ tròn theo danh mục ────────────────────────────────────
    @GetMapping("/category-breakdown")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> categoryBreakdown(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId) {
        return ResponseEntity.ok(ApiResponse.success(
                transactionService.getCategoryBreakdown(student.getId(), semesterId)));
    }

    // ── Xuất Excel ────────────────────────────────────────────────────
    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @AuthenticationPrincipal Student student,
            @RequestParam Long semesterId) throws Exception {

        byte[] bytes = transactionService.exportToExcel(student.getId(), semesterId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"GiaoDich.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }
}
