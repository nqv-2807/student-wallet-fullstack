package com.studentwallet.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

public class BudgetDTO {

    // ===== REQUEST: Tạo / cập nhật hạn mức một danh mục =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpsertRequest {
        @NotNull(message = "Danh mục không được để trống")
        private Long categoryId;

        @NotNull(message = "Học kỳ không được để trống")
        private Long semesterId;

        @NotNull(message = "Hạn mức không được để trống")
        @Positive(message = "Hạn mức phải lớn hơn 0")
        private BigDecimal limitAmount;
    }

    // ===== REQUEST: Cập nhật nhiều hạn mức cùng lúc =====
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class BulkUpsertRequest {
        @NotNull private Long semesterId;
        private List<CategoryLimit> limits;

        @Data @NoArgsConstructor @AllArgsConstructor
        public static class CategoryLimit {
            private Long categoryId;
            @Positive private BigDecimal limitAmount;
        }
    }

    // ===== RESPONSE: Hạn mức một danh mục =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CategoryBudgetResponse {
        private Long   budgetLimitId;
        // Category info
        private Long   categoryId;
        private String categoryCode;
        private String categoryName;
        private String categoryColor;
        private String categoryIcon;
        // Semester info
        private Long   semesterId;
        private String semesterName;
        // Budget data
        private BigDecimal limitAmount;
        private BigDecimal spentAmount;
        private BigDecimal remainingAmount;
        private Double     usedPercent;
        private String     safetyStatus;   // "AN_TOAN" | "CANH_BAO" | "VUOT_HAN_MUC"
        private String     safetyLabel;    // "An toàn (61.9%)"
    }

    // ===== RESPONSE: Toàn bộ ngân sách học kỳ =====
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SemesterBudgetResponse {
        private Long   semesterId;
        private String semesterName;
        private BigDecimal totalIncome;
        private BigDecimal totalSpent;
        private BigDecimal totalRemaining;
        private Double     overallUsedPercent;
        private List<CategoryBudgetResponse> categories;
    }
}
