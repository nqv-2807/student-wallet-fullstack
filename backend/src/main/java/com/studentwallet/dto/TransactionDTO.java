package com.studentwallet.dto;

import com.studentwallet.model.Transaction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionDTO {

    // ===== REQUEST: Tạo giao dịch =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateRequest {

        @NotBlank(message = "Nội dung giao dịch không được để trống")
        private String title;

        private String note;

        @NotNull(message = "Số tiền không được để trống")
        @Positive(message = "Số tiền phải lớn hơn 0")
        private BigDecimal amount;

        @NotNull(message = "Loại giao dịch không được để trống")
        private Transaction.TransactionType transactionType; // THU | CHI

        @NotNull(message = "Danh mục không được để trống")
        private Long categoryId;   // FK → categories.id  (động)

        @NotNull(message = "Học kỳ không được để trống")
        private Long semesterId;   // FK → semesters.id   (động)

        @NotNull(message = "Ngày phát sinh không được để trống")
        private LocalDateTime transactionDate;

        @NotNull(message = "Trạng thái không được để trống")
        private Transaction.TransactionStatus status;
    }

    // ===== REQUEST: Cập nhật giao dịch (tất cả optional) =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpdateRequest {
        private String title;
        private String note;
        @Positive(message = "Số tiền phải lớn hơn 0")
        private BigDecimal amount;
        private Transaction.TransactionType transactionType;
        private Long categoryId;
        private Long semesterId;
        private LocalDateTime transactionDate;
        private Transaction.TransactionStatus status;
    }

    // ===== RESPONSE =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long   id;
        private String title;
        private String note;
        private BigDecimal amount;
        private String signedAmount;          // "+10.000.000 đ" / "-450.000 đ"
        private Transaction.TransactionType  transactionType;
        private String transactionTypeLabel;  // "Khoản Thu (+)"
        // Category
        private Long   categoryId;
        private String categoryCode;
        private String categoryName;
        private String categoryColor;
        private String categoryIcon;
        // Semester
        private Long   semesterId;
        private String semesterName;
        private String semesterShortName;
        // Dates & status
        private LocalDateTime transactionDate;
        private Transaction.TransactionStatus status;
        private String statusLabel;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    // ===== SEARCH / FILTER =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SearchRequest {
        private String keyword;
        private Transaction.TransactionType transactionType;
        private Long   categoryId;
        private Long   semesterId;
        private Transaction.TransactionStatus status;
        private LocalDateTime fromDate;
        private LocalDateTime toDate;
        private int    page;
        private int    size;
        private String sortBy;    // "transactionDate" | "amount"
        private String sortDir;   // "asc" | "desc"
    }

    // ===== SEMESTER SUMMARY (Dashboard) =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SemesterSummary {
        private Long   semesterId;
        private String semesterName;
        private BigDecimal totalIncome;
        private BigDecimal totalExpense;
        private BigDecimal balance;
        private BigDecimal totalBudgetLimit;
        private Double usedPercent;
        private Double incomeChangePercent;
        private Double expenseChangePercent;
    }
}
